const REQUIRED_ENVIRONMENT_VARIABLES = ['FRONT_END_URL', 'RESEND_API_KEY'];

export function parseEnvironmentVariables() {
  const missingVariables = REQUIRED_ENVIRONMENT_VARIABLES.filter(
    (envVar) => process.env[envVar] === undefined,
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `The following environment variables are required for bootstraping the application: ${missingVariables.join(', ')}`,
    );
  }

  return;
}
