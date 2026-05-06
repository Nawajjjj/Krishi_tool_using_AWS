import { CloudWatchLogsClient, PutLogEventsCommand } from "@aws-sdk/client-cloudwatch-logs";

// Initialize the CloudWatch Logs Client using the same Academy credentials
const cwClient = new CloudWatchLogsClient({
  region: import.meta.env.VITE_AWS_REGION,
  credentials: {
    accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY,
    sessionToken: import.meta.env.VITE_AWS_SESSION_TOKEN
  }
});

const LOG_GROUP_NAME = "krishi-sakhi-logs";
const LOG_STREAM_NAME = "frontend-errors";

export const logToCloudWatch = async (message, type = "INFO") => {
  try {
    const logEvent = {
        message: `[${type}] ${typeof message === 'object' ? JSON.stringify(message) : message}`,
        timestamp: Date.now(),
    };

    const command = new PutLogEventsCommand({
      logGroupName: LOG_GROUP_NAME,
      logStreamName: LOG_STREAM_NAME,
      logEvents: [logEvent],
    });

    await cwClient.send(command);
    console.log("🪵 Successfully logged to AWS CloudWatch:", message);
  } catch (error) {
    console.error("❌ Failed to send log to CloudWatch. (Did you create the Log Group/Stream in AWS Console?)", error);
  }
};
