import { APIGatewayProxyHandler } from 'aws-lambda';
import { solve } from './solver';

const MIN_DISKS = 1;
const MAX_DISKS = 25;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const diskCount = parseInt(event.queryStringParameters?.disks || '');

    if (isNaN(diskCount)) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing or invalid disks query parameter' }),
      };
    }

    if (!Number.isInteger(diskCount)) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Disk count must be an integer' }),
      };
    }

    if (diskCount < MIN_DISKS || diskCount > MAX_DISKS) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: `Disk count must be between ${MIN_DISKS} and ${MAX_DISKS}`
        }),
      };
    }

    const solution = solve(diskCount);

    return {
      statusCode: 200,
      body: JSON.stringify(solution),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return {
      statusCode: 500,
      body: JSON.stringify({ error: message }),
    };
  }
};
