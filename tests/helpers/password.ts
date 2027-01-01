import { hashPassword, verifyPassword } from "@algonyx-platform/auth";
import { testSetting } from "./test-environment";

const pepper = () => Buffer.from(testSetting("PASSWORD_PEPPER"), "base64");

export const hashTestPassword = (password: string) => hashPassword(password, pepper());

export const passwordMatches = (password: string, passwordHash: string) =>
  verifyPassword(password, passwordHash, pepper());
