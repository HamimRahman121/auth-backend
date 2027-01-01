import { testSetting } from "./test-environment";

/** The header our own site sends with every POST. Without it the backend answers 403. */
export const csrfHeaders = () => ({ Origin: testSetting("ALLOWED_ORIGIN") });
