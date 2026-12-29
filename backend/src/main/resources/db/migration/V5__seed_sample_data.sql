-- V5: Seed realistic sample data into database (idempotent)
-- 1. Branches
INSERT INTO branches (id, created_at, updated_at, name, code, address, phone, active)
VALUES
    ('11111111-1111-1111-1111-111111111101', now(), now(), 'Chi nhánh Hà Đông', 'CN-HD-01', '124 Nguyễn Trãi, Hà Đông, Hà Nội (20.980812, 105.787431)', '02438546868', true),
    ('11111111-1111-1111-1111-111111111102', now(), now(), 'Chi nhánh Cầu Giấy (Master Hub)', 'HUB-CG-02', '85 Cầu Giấy, Quan Hoa, Cầu Giấy, Hà Nội (21.031892, 105.799543)', '02437686868', true),
    ('11111111-1111-1111-1111-111111111103', now(), now(), 'Chi nhánh Đống Đa', 'CN-DD-03', '212 Tây Sơn, Trung Liệt, Đống Đa, Hà Nội (21.009123, 105.824512)', '02435636868', true),
    ('11111111-1111-1111-1111-111111111104', now(), now(), 'Chi nhánh Thanh Xuân', 'CN-TX-04', '310 Nguyễn Xiển, Thanh Xuân, Hà Nội (20.988450, 105.805120)', '02435526868', true)
ON CONFLICT (code) DO NOTHING;

-- 2. Staff Users (password for all sample staff: RepairHub@2026)
INSERT INTO users (id, created_at, updated_at, full_name, email, phone, password_hash, role, status, failed_login_count, branch_id)
VALUES
    ('22222222-2222-2222-2222-222222222201', now(), now(), 'Trần Minh Đức', 'duc.tm@repairhub.vn', '0912456789', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'MANAGER', 'ACTIVE', 0, '11111111-1111-1111-1111-111111111101'),
    ('22222222-2222-2222-2222-222222222202', now(), now(), 'Lê Thu Hà', 'ha.lt@repairhub.vn', '0977889900', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'RECEPTIONIST', 'ACTIVE', 0, '11111111-1111-1111-1111-111111111101'),
    ('22222222-2222-2222-2222-222222222203', now(), now(), 'Nguyễn Hoàng Nam', 'nam.nh@repairhub.vn', '0988112233', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'TECHNICIAN', 'ACTIVE', 0, '11111111-1111-1111-1111-111111111101'),
    ('22222222-2222-2222-2222-222222222204', now(), now(), 'Phạm Văn Minh', 'minh.pv@repairhub.vn', '0966554433', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'TECHNICIAN', 'ACTIVE', 0, '11111111-1111-1111-1111-111111111102')
ON CONFLICT (email) DO NOTHING;

-- 3. Customers
INSERT INTO customers (id, created_at, updated_at, full_name, phone, email, address, active)
VALUES
    ('33333333-3333-3333-3333-333333333301', now(), now(), 'Phạm Gia Huy', '0904998712', 'huy.pg@gmail.com', 'Hà Đông, Hà Nội', true),
    ('33333333-3333-3333-3333-333333333302', now(), now(), 'Nguyễn Minh Anh', '0912345678', 'anh.nm@gmail.com', 'Cầu Giấy, Hà Nội', true),
    ('33333333-3333-3333-3333-333333333303', now(), now(), 'Trần Quốc Bảo', '0987654321', 'bao.tq@gmail.com', 'Đống Đa, Hà Nội', true),
    ('33333333-3333-3333-3333-333333333304', now(), now(), 'Lê Thảo Vy', '0977112233', 'vy.lt@gmail.com', 'Thanh Xuân, Hà Nội', true)
ON CONFLICT (phone) DO NOTHING;

-- 4. Devices
INSERT INTO devices (id, created_at, updated_at, customer_id, imei, serial_number, brand, model, color, device_type, active)
VALUES
    ('44444444-4444-4444-4444-444444444401', now(), now(), '33333333-3333-3333-3333-333333333301', NULL, 'C02ZL19MMD6R', 'Apple', 'MacBook Air M1 13"', 'Silver', 'LAPTOP', true),
    ('44444444-4444-4444-4444-444444444402', now(), now(), '33333333-3333-3333-3333-333333333302', '356789012345678', 'F2LZN123Q6L', 'Apple', 'iPhone 15 Pro', 'Natural Titanium', 'PHONE', true),
    ('44444444-4444-4444-4444-444444444403', now(), now(), '33333333-3333-3333-3333-333333333303', '359911223344556', 'R5CW123456A', 'Samsung', 'Galaxy S24 Ultra', 'Titanium Gray', 'PHONE', true),
    ('44444444-4444-4444-4444-444444444404', now(), now(), '33333333-3333-3333-3333-333333333304', NULL, 'G99AW987654', 'Apple', 'Watch Series 9 45mm', 'Midnight', 'WATCH', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Parts
INSERT INTO parts (id, created_at, updated_at, sku, name, compatible_model, unit, unit_price, stock_quantity, min_stock_quantity, warranty_months, active)
VALUES
    ('55555555-5555-5555-5555-555555555501', now(), now(), 'MAN-MBA-M1', 'Cụm màn hình MacBook Air M1 Retina', 'MacBook Air M1 2020', 'cái', 6500000, 8, 3, 6, true),
    ('55555555-5555-5555-5555-555555555502', now(), now(), 'PIN-IP15P', 'Pin Zin iPhone 15 Pro', 'iPhone 15 Pro', 'viên', 1250000, 20, 5, 12, true),
    ('55555555-5555-5555-5555-555555555503', now(), now(), 'MAN-S24U', 'Màn hình Dynamic AMOLED S24 Ultra', 'Galaxy S24 Ultra', 'cái', 5800000, 4, 3, 6, true),
    ('55555555-5555-5555-5555-555555555504', now(), now(), 'CAM-IP15P', 'Cụm Camera sau iPhone 15 Pro', 'iPhone 15 Pro', 'cụm', 3200000, 6, 2, 6, true),
    ('55555555-5555-5555-5555-555555555505', now(), now(), 'PIN-AW9', 'Pin Apple Watch Series 9', 'Watch Series 9', 'viên', 850000, 12, 4, 6, true)
ON CONFLICT (sku) DO NOTHING;

-- 6. Default SLA Policies
INSERT INTO sla_policies (id, created_at, updated_at, branch_id, priority, target_minutes, warning_threshold_percent, active)
VALUES
    ('66666666-6666-6666-6666-666666666601', now(), now(), NULL, 'LOW', 4320, 80, true),
    ('66666666-6666-6666-6666-666666666602', now(), now(), NULL, 'NORMAL', 2880, 80, true),
    ('66666666-6666-6666-6666-666666666603', now(), now(), NULL, 'HIGH', 1440, 80, true),
    ('66666666-6666-6666-6666-666666666604', now(), now(), NULL, 'URGENT', 480, 80, true)
ON CONFLICT (id) DO NOTHING;

-- 7. Sample Repair Tickets
INSERT INTO repair_tickets (id, created_at, updated_at, ticket_code, branch_id, customer_id, device_id, created_by, technician_id, issue_description, initial_condition, accessories, status, priority, received_at, sla_due_at, estimated_cost, final_cost, last_activity_at, public_tracking_token, active)
VALUES
    ('77777777-7777-7777-7777-777777777701', now(), now(), 'SRV-261229-DEMO01', '11111111-1111-1111-1111-111111111101', '33333333-3333-3333-3333-333333333301', '44444444-4444-4444-4444-444444444401', '22222222-2222-2222-2222-222222222202', '22222222-2222-2222-2222-222222222203', 'Sọc màn hình LCD Retina, cần thay cụm màn hình mới', 'Màn hình & Bản lề: Hư hỏng', 'Sạc Type-C', 'REPAIRING', 'URGENT', now() - interval '3 hours', now() + interval '5 hours', 6800000, 6800000, now(), 'demo-token-01', true),
    ('77777777-7777-7777-7777-777777777702', now(), now(), 'SRV-261229-DEMO02', '11111111-1111-1111-1111-111111111101', '33333333-3333-3333-3333-333333333302', '44444444-4444-4444-4444-444444444402', '22222222-2222-2222-2222-222222222202', '22222222-2222-2222-2222-222222222203', 'Pin chai còn 72%, máy nóng nhanh khi sạc', 'Khung viền & 4 góc: Trầy xước', 'Ốp lưng', 'WAITING_CONFIRMATION', 'NORMAL', now() - interval '5 hours', now() + interval '43 hours', 1450000, 0, now(), 'demo-token-02', true),
    ('77777777-7777-7777-7777-777777777703', now(), now(), 'SRV-261229-DEMO03', '11111111-1111-1111-1111-111111111102', '33333333-3333-3333-3333-333333333303', '44444444-4444-4444-4444-444444444403', '22222222-2222-2222-2222-222222222202', NULL, 'Vỡ kính màn hình ngoài, cảm ứng vẫn hoạt động', 'Màn hình / Cảm ứng: Nứt / Vỡ', 'Bút S-Pen', 'RECEIVED', 'HIGH', now() - interval '1 hour', now() + interval '23 hours', 0, 0, now(), 'demo-token-03', true),
    ('77777777-7777-7777-7777-777777777704', now(), now(), 'SRV-261229-DEMO04', '11111111-1111-1111-1111-111111111101', '33333333-3333-3333-3333-333333333304', '44444444-4444-4444-4444-444444444404', '22222222-2222-2222-2222-222222222202', '22222222-2222-2222-2222-222222222204', 'Thay pin mới và vệ sinh ron chống nước', 'Bình thường', 'Dây đeo', 'DELIVERED', 'NORMAL', now() - interval '3 days', now() - interval '1 day', 950000, 950000, now() - interval '1 day', 'demo-token-04', true)
ON CONFLICT (ticket_code) DO NOTHING;

-- 8. Warranty for delivered ticket
INSERT INTO warranties (id, created_at, updated_at, warranty_code, ticket_id, device_id, customer_id, start_date, end_date, status, note)
VALUES
    ('88888888-8888-8888-8888-888888888801', now(), now(), 'WAR-DEMO04', '77777777-7777-7777-7777-777777777704', '44444444-4444-4444-4444-444444444404', '33333333-3333-3333-3333-333333333304', current_date - 1, current_date + 180, 'ACTIVE', 'Bảo hành thay pin Apple Watch Series 9')
ON CONFLICT (warranty_code) DO NOTHING;
