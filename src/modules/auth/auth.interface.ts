import type { Role } from "../../types";

export interface signupPayload {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export interface loginPayload {
  email: string;
  password: string;
}
