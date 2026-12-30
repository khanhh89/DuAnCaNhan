package com.repairhub.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import com.repairhub.backend.security.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.RSAPublicKeySpec;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SocialAuthService {
    private final UserRepository users;
    private final UserOAuthAccountRepository oauthAccounts;
    private final RefreshTokenRepository refreshTokens;
    private final BranchRepository branches;
    private final JwtService jwt;
    private final AuditService audit;
    private final ObjectMapper mapper;
    private final RestClient http = RestClient.create();

    private final String googleClientId;
    private final String googleClientSecret;
    private final String facebookAppId;
    private final String facebookAppSecret;
    private final String appleClientId;
    private final String appleClientSecret;

    private volatile Instant appleKeysFetchedAt = Instant.EPOCH;
    private final Map<String, RSAPublicKey> appleKeyCache = new ConcurrentHashMap<>();

    public SocialAuthService(
            UserRepository users,
            UserOAuthAccountRepository oauthAccounts,
            RefreshTokenRepository refreshTokens,
            BranchRepository branches,
            JwtService jwt,
            AuditService audit,
            ObjectMapper mapper,
            @Value("${app.oauth.google-client-id:}") String googleClientId,
            @Value("${app.oauth.google-client-secret:}") String googleClientSecret,
            @Value("${app.oauth.facebook-app-id:}") String facebookAppId,
            @Value("${app.oauth.facebook-app-secret:}") String facebookAppSecret,
            @Value("${app.oauth.apple-client-id:}") String appleClientId,
            @Value("${app.oauth.apple-client-secret:}") String appleClientSecret) {
        this.users = users;
        this.oauthAccounts = oauthAccounts;
        this.refreshTokens = refreshTokens;
        this.branches = branches;
        this.jwt = jwt;
        this.audit = audit;
        this.mapper = mapper;
        this.googleClientId = googleClientId;
        this.googleClientSecret = googleClientSecret;
        this.facebookAppId = facebookAppId;
        this.facebookAppSecret = facebookAppSecret;
        this.appleClientId = appleClientId;
        this.appleClientSecret = appleClientSecret;
    }

    @Transactional
    public AuthResult exchangeCodeAndLogin(String provider, String code, String redirectUri, String idToken,
            String fullName) {
        String p = provider.trim().toUpperCase(Locale.ROOT);
        if ("GOOGLE".equals(p)) {
            if (idToken != null && !idToken.isBlank())
                return loginWithGoogle(idToken);
            if (googleClientSecret == null || googleClientSecret.isBlank())
                throw DomainException.bad("GOOGLE_CLIENT_SECRET chưa được cấu hình");
            var body = new org.springframework.util.LinkedMultiValueMap<String, String>();
            body.add("code", code);
            body.add("client_id", googleClientId);
            body.add("client_secret", googleClientSecret);
            body.add("redirect_uri", redirectUri);
            body.add("grant_type", "authorization_code");
            JsonNode tokenRes = http.post()
                    .uri("https://oauth2.googleapis.com/token")
                    .contentType(org.springframework.http.MediaType.APPLICATION_FORM_URLENCODED)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);
            String exchangedIdToken = tokenRes == null ? "" : tokenRes.path("id_token").asText("");
            if (exchangedIdToken.isBlank())
                throw DomainException.unauthorized("Không đổi được Google id_token");
            return loginWithGoogle(exchangedIdToken);
        }
        if ("FACEBOOK".equals(p)) {
            JsonNode tokenRes = http.get()
                    .uri("https://graph.facebook.com/v19.0/oauth/access_token?client_id={id}&redirect_uri={r}&client_secret={s}&code={c}",
                            facebookAppId, redirectUri, facebookAppSecret, code)
                    .retrieve()
                    .body(JsonNode.class);
            String fbAccessToken = tokenRes == null ? "" : tokenRes.path("access_token").asText("");
            if (fbAccessToken.isBlank())
                throw DomainException.unauthorized("Không đổi được Facebook access_token");
            return loginWithFacebook(fbAccessToken);
        }
        if ("APPLE".equals(p)) {
            if (idToken != null && !idToken.isBlank())
                return loginWithApple(idToken, fullName);
            if (appleClientSecret == null || appleClientSecret.isBlank())
                throw DomainException.bad("APPLE_CLIENT_SECRET chưa được cấu hình");
            var body = new org.springframework.util.LinkedMultiValueMap<String, String>();
            body.add("client_id", appleClientId);
            body.add("client_secret", appleClientSecret);
            body.add("code", code);
            body.add("grant_type", "authorization_code");
            body.add("redirect_uri", redirectUri);
            JsonNode tokenRes = http.post()
                    .uri("https://appleid.apple.com/auth/token")
                    .contentType(org.springframework.http.MediaType.APPLICATION_FORM_URLENCODED)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);
            String exchangedIdToken = tokenRes == null ? "" : tokenRes.path("id_token").asText("");
            if (exchangedIdToken.isBlank())
                throw DomainException.unauthorized("Không đổi được Apple id_token");
            return loginWithApple(exchangedIdToken, fullName);
        }
        throw DomainException.bad("Provider OAuth không được hỗ trợ");
    }

    @Transactional
    public AuthResult loginWithGoogle(String idToken) {
        if (googleClientId == null || googleClientId.isBlank())
            throw DomainException.bad("GOOGLE_CLIENT_ID chưa được cấu hình");
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(), GsonFactory.getDefaultInstance())
                    .setAudience(List.of(googleClientId))
                    .build();
            GoogleIdToken token = verifier.verify(idToken);
            if (token == null)
                throw DomainException.unauthorized("Google ID token không hợp lệ");
            GoogleIdToken.Payload p = token.getPayload();
            if (!Boolean.TRUE.equals(p.getEmailVerified()))
                throw DomainException.unauthorized("Email Google chưa được xác minh");
            String email = p.getEmail().toLowerCase(Locale.ROOT);
            String name = p.get("name") != null ? String.valueOf(p.get("name")) : email.split("@")[0];
            String avatar = p.get("picture") != null ? String.valueOf(p.get("picture")) : null;
            return resolveAndIssue("GOOGLE", p.getSubject(), email, name, avatar);
        } catch (DomainException e) {
            throw e;
        } catch (Exception e) {
            throw DomainException.unauthorized("Xác thực Google thất bại");
        }
    }

    @Transactional
    public AuthResult loginWithFacebook(String accessToken) {
        if (facebookAppId == null || facebookAppId.isBlank() || facebookAppSecret == null || facebookAppSecret.isBlank())
            throw DomainException.bad("FACEBOOK_APP_ID / FACEBOOK_APP_SECRET chưa được cấu hình");
        try {
            String appToken = facebookAppId + "|" + facebookAppSecret;
            JsonNode debug = http.get()
                    .uri("https://graph.facebook.com/debug_token?input_token={t}&access_token={a}", accessToken, appToken)
                    .retrieve()
                    .body(JsonNode.class);
            JsonNode data = debug == null ? null : debug.path("data");
            if (data == null || !data.path("is_valid").asBoolean(false)
                    || !facebookAppId.equals(data.path("app_id").asText())) {
                throw DomainException.unauthorized("Facebook access token không hợp lệ");
            }
            JsonNode me = http.get()
                    .uri("https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token={t}", accessToken)
                    .retrieve()
                    .body(JsonNode.class);
            if (me == null || me.path("id").asText("").isBlank())
                throw DomainException.unauthorized("Không lấy được thông tin Facebook");
            String fbId = me.path("id").asText();
            String name = me.path("name").asText("Facebook User");
            String email = me.path("email").asText("");
            if (email.isBlank()) {
                email = "fb_" + fbId + "@oauth.repairhub.local";
            } else {
                email = email.toLowerCase(Locale.ROOT);
            }
            String avatar = me.path("picture").path("data").path("url").asText(null);
            return resolveAndIssue("FACEBOOK", fbId, email, name, avatar);
        } catch (DomainException e) {
            throw e;
        } catch (Exception e) {
            throw DomainException.unauthorized("Xác thực Facebook thất bại");
        }
    }

    @Transactional
    public AuthResult loginWithApple(String idToken, String fullName) {
        if (appleClientId == null || appleClientId.isBlank())
            throw DomainException.bad("APPLE_CLIENT_ID chưa được cấu hình");
        try {
            String[] parts = idToken.split("\\.");
            if (parts.length < 2)
                throw DomainException.unauthorized("Apple ID token không hợp lệ");
            JsonNode header = mapper.readTree(Base64.getUrlDecoder().decode(parts[0]));
            String kid = header.path("kid").asText("");
            RSAPublicKey key = getAppleKey(kid);
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .requireIssuer("https://appleid.apple.com")
                    .requireAudience(appleClientId)
                    .build()
                    .parseSignedClaims(idToken)
                    .getPayload();
            String sub = claims.getSubject();
            String email = claims.get("email", String.class);
            if (email == null || email.isBlank()) {
                email = "apple_" + sub + "@oauth.repairhub.local";
            } else {
                email = email.toLowerCase(Locale.ROOT);
            }
            String name = (fullName != null && !fullName.isBlank()) ? fullName.trim() : email.split("@")[0];
            return resolveAndIssue("APPLE", sub, email, name, null);
        } catch (DomainException e) {
            throw e;
        } catch (Exception e) {
            throw DomainException.unauthorized("Xác thực Apple ID thất bại");
        }
    }

    private RSAPublicKey getAppleKey(String kid) throws Exception {
        if (appleKeyCache.isEmpty() || appleKeysFetchedAt.isBefore(Instant.now().minus(Duration.ofHours(6)))
                || !appleKeyCache.containsKey(kid)) {
            JsonNode jwks = http.get()
                    .uri("https://appleid.apple.com/auth/keys")
                    .retrieve()
                    .body(JsonNode.class);
            if (jwks != null && jwks.has("keys")) {
                appleKeyCache.clear();
                KeyFactory kf = KeyFactory.getInstance("RSA");
                for (JsonNode k : jwks.get("keys")) {
                    BigInteger n = new BigInteger(1, Base64.getUrlDecoder().decode(k.get("n").asText()));
                    BigInteger e = new BigInteger(1, Base64.getUrlDecoder().decode(k.get("e").asText()));
                    RSAPublicKey pub = (RSAPublicKey) kf.generatePublic(new RSAPublicKeySpec(n, e));
                    appleKeyCache.put(k.get("kid").asText(), pub);
                }
                appleKeysFetchedAt = Instant.now();
            }
        }
        RSAPublicKey key = appleKeyCache.get(kid);
        if (key == null)
            throw DomainException.unauthorized("Không tìm thấy Apple public key phù hợp");
        return key;
    }

    private AuthResult resolveAndIssue(String provider, String providerUserId, String email, String fullName,
            String avatarUrl) {
        Optional<UserOAuthAccount> existingLink = oauthAccounts.findByProviderAndProviderUserId(provider, providerUserId);
        User user;
        if (existingLink.isPresent()) {
            user = users.findById(existingLink.get().userId)
                    .orElseThrow(() -> DomainException.unauthorized("Tài khoản không tồn tại"));
        } else {
            user = users.findByEmailIgnoreCaseAndDeletedAtIsNull(email).orElseGet(() -> {
                User nu = new User();
                nu.fullName = fullName;
                nu.email = email;
                nu.avatarUrl = avatarUrl;
                nu.passwordHash = null;
                nu.role = UserRole.RECEPTIONIST;
                nu.status = AccountStatus.ACTIVE;
                nu.branchId = branches.findByActiveTrueOrderByNameAsc().stream().findFirst().map(b -> b.id).orElse(null);
                return users.save(nu);
            });
            UserOAuthAccount link = new UserOAuthAccount();
            link.userId = user.id;
            link.provider = provider;
            link.providerUserId = providerUserId;
            oauthAccounts.save(link);
        }

        if (user.status != AccountStatus.ACTIVE)
            throw DomainException.forbidden("Tài khoản đã bị khóa hoặc vô hiệu hóa");
        if (avatarUrl != null && (user.avatarUrl == null || user.avatarUrl.isBlank())) {
            user.avatarUrl = avatarUrl;
        }
        user.lastLoginAt = Instant.now();
        users.save(user);
        audit.record(user.id, "OAUTH_LOGIN_SUCCESS", "USER", user.id, null, Map.of("provider", provider), null);

        String access = jwt.create(user.id.toString(), user.email, user.role.name());
        String rawRefresh = UUID.randomUUID() + "." + UUID.randomUUID();
        RefreshToken rt = new RefreshToken();
        rt.userId = user.id;
        rt.tokenHash = jwt.hash(rawRefresh);
        rt.expiresAt = Instant.now().plus(Duration.ofDays(7));
        refreshTokens.save(rt);
        return new AuthResult(access, rawRefresh, "Bearer", 1800, UserProfile.from(user));
    }
}
