import { apiDelete, apiGet, apiPatch, apiPost, apiPut, type Branch, type Customer, type CustomerHistoryView, type Device, type EntityId, type UserProfile } from "./types";

export type UserInput = {
  fullName: string;
  email: string;
  password: string;
  role: UserProfile["role"];
  phone?: string;
  branchId?: EntityId;
};

export type UserUpdate = Partial<Omit<UserInput, "password">>;
export type CustomerInput = Omit<Customer, "id">;
export type DeviceInput = Omit<Device, "id">;
export type BranchInput = {
  name: string;
  code: string;
  address?: string;
  phone?: string;
};

export function createBranch(input: BranchInput): Promise<Branch> {
  return apiPost("/branches", input);
}

export function updateBranch(id: EntityId, input: BranchInput): Promise<Branch> {
  return apiPut(`/branches/${id}`, input);
}

export function deleteBranch(id: EntityId): Promise<void> {
  return apiDelete(`/branches/${id}`);
}

export function listBranches(): Promise<Branch[]> {
  return apiGet("/branches");
}

export function listUsers(params?: { q?: string; role?: UserProfile["role"] }): Promise<UserProfile[]> {
  return apiGet("/users", { params });
}

export function createUser(input: UserInput): Promise<UserProfile> {
  return apiPost("/users", input);
}

export function updateUser(id: EntityId, input: UserUpdate): Promise<UserProfile> {
  return apiPut(`/users/${id}`, input);
}

export function setUserActive(id: EntityId, active: boolean): Promise<UserProfile> {
  return apiPatch(`/users/${id}/status`, null, { params: { active } });
}

export function deleteUser(id: EntityId): Promise<void> {
  return apiDelete(`/users/${id}`);
}

export function listCustomers(q?: string): Promise<Customer[]> {
  return apiGet("/customers", { params: q ? { q } : undefined });
}

export function createCustomer(input: CustomerInput): Promise<Customer> {
  return apiPost("/customers", input);
}

export function updateCustomer(id: EntityId, input: CustomerInput): Promise<Customer> {
  return apiPut(`/customers/${id}`, input);
}

export function deleteCustomer(id: EntityId): Promise<void> {
  return apiDelete(`/customers/${id}`);
}

export function listCustomerDevices(customerId: EntityId): Promise<Device[]> {
  return apiGet(`/customers/${customerId}/devices`);
}

export function getCustomerHistory(customerId: EntityId): Promise<CustomerHistoryView> {
  return apiGet(`/customers/${customerId}/history`);
}

export function createDevice(input: DeviceInput): Promise<Device> {
  return apiPost("/devices", input);
}

export function transferDevice(
  id: EntityId,
  customerId: EntityId,
  reason: string,
): Promise<Device> {
  return apiPost(`/devices/${id}/transfer`, null, {
    params: { customerId, reason },
  });
}
