import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    public_ticket_lookup: {
      executor: "constant-vus",
      vus: 10,
      duration: "30s",
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.05"],
    http_req_duration: ["p(95)<1000"],
  },
};

export default function () {
  const baseUrl = __ENV.BASE_URL || "http://localhost:8080";
  const response = http.get(`${baseUrl}/actuator/health`);
  check(response, {
    "health endpoint responds": (r) => r.status === 200,
  });
  sleep(1);
}
