/**
 * Safety gates for the optional staging-only test doctor provisioning script.
 * These checks are local safeguards. They do not prove a hosted project is staging.
 */
export function testDoctorProvisioningSafetyError(env) {
  if (env.DENTBRIDGE_ENVIRONMENT !== "staging") {
    return "Set DENTBRIDGE_ENVIRONMENT=staging before provisioning test doctors.";
  }

  if (env.DENTBRIDGE_CONFIRM_TEST_DOCTOR_PROVISIONING !== "STAGING_ONLY") {
    return "Explicit staging-only provisioning confirmation is required.";
  }

  if (!env.DOCTOR_UNIVERSITY_ID) {
    return "Set DOCTOR_UNIVERSITY_ID explicitly. No university default is allowed.";
  }

  let url;
  try {
    url = new URL(env.SUPABASE_URL || "");
  } catch {
    return "SUPABASE_URL must be a valid hosted Supabase project URL.";
  }

  const match = url.hostname.match(/^([a-z0-9-]+)\.supabase\.co$/i);
  if (url.protocol !== "https:" || !match) {
    return "Test doctor provisioning requires an HTTPS Supabase project URL.";
  }

  if (!env.DENTBRIDGE_EXPECTED_PROJECT_REF || env.DENTBRIDGE_EXPECTED_PROJECT_REF !== match[1]) {
    return "DENTBRIDGE_EXPECTED_PROJECT_REF must match the explicitly selected Supabase URL.";
  }

  return null;
}
