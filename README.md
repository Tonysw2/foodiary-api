# Foodiary API

Foodiary is a serverless API for tracking meals. The user sends a photo or an audio recording of a meal, and the API uses OpenAI to identify the foods and estimate calories, proteins, carbohydrates and fats.

This is a course project (JStack). The mobile app is in [foodiary-app](https://github.com/Tonysw2/foodiary-app).

## Table of Contents

- [Features](#features)
- [How It Works](#how-it-works)
- [Technologies](#technologies)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)

## Features

- **Meal Logging:** Send a JPEG photo or an M4A audio file of up to 10 MB and get the list of foods with their nutritional values.
- **Daily History:** List the meals of a specific day.
- **Nutrition Goals:** Daily calories and macros are calculated at sign-up from the user's profile, activity level and goal, and can be changed later.
- **Authentication:** Sign up, sign in, refresh token and password recovery with AWS Cognito.

## How It Works

1. The client creates a meal and receives a presigned URL.
2. The client uploads the file straight to S3, without passing through the API.
3. The upload triggers a Lambda function that sends the meal to an SQS queue.
4. Another Lambda function reads the queue and calls OpenAI. Audio files are transcribed first.
5. The result is validated with Zod and saved in DynamoDB.

If processing fails, the message returns to the queue for a second attempt. If it fails again, it goes to a dead-letter queue, and a CloudWatch alarm sends an email. Sign-up uses a saga: if saving the account in DynamoDB fails, the Cognito user is removed.

## Technologies

- **Language:** TypeScript
- **Runtime:** Node.js on AWS Lambda
- **Infrastructure:** Serverless Framework v4
- **Database:** DynamoDB (single-table design)
- **AWS Services:**
  - API Gateway
  - Cognito
  - S3 and CloudFront
  - SQS
  - SNS and CloudWatch
- **Tools and Libraries:**
  - OpenAI SDK
  - Zod
  - React Email
  - Biome

## Installation and Setup

### Prerequisites

- Node.js
- pnpm 10
- An AWS account with credentials configured
- Serverless Framework v4
- An OpenAI API key

### Deploy

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Create the environment file and fill it in:
   ```bash
   cp .env.example .env
   ```
3. Change `org` in `serverless.yml` to your own Serverless Framework organization.
4. Deploy to AWS:
   ```bash
   serverless deploy
   ```

This creates real resources in your AWS account, which may generate costs.

## Environment Variables

| Variable | Description |
| --- | --- |
| `OPENAI_API_KEY` | OpenAI key used to process the meals |
| `DLQ_ALARM_EMAIL` | Email that receives the dead-letter queue alarm |
| `MEALS_CDN_DOMAIN_NAME` | Custom domain for the CDN (optional) |
| `MEALS_CDN_CERTIFICATE_ARN` | Certificate for the custom domain (optional) |
| `ROUTE53_HOSTED_ZONE_ID` | Hosted zone for the custom domain (optional) |
