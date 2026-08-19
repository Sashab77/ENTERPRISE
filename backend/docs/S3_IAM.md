S3 IAM and Credentials Guidance

1) Recommended IAM policy (least privilege)

Allow these actions on the specific bucket and prefix (replace <BUCKET> and <PREFIX>):

{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::<BUCKET>",
        "arn:aws:s3:::<BUCKET>/<PREFIX>/*"
      ]
    }
  ]
}

Notes:
- Use an explicit prefix like `payslips/` to scope access.
- Use role-based access for production (EC2/ECS/EKS task role / IAM role for AWS Lambda) rather than long-lived keys.
- For CI, create a dedicated limited-scope user and rotate keys regularly.

2) Environment Variables supported by the project
- `AWS_S3_BUCKET` or `S3_BUCKET` — bucket name
- `AWS_REGION` or `S3_REGION` — region (default `us-east-1`)
- `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` — optional when not using role

3) Troubleshooting
- "Bucket not found" — confirm the bucket name and region.
- "Access denied" — confirm IAM policy includes `s3:GetObject`/`s3:PutObject` on the prefix.
- Use the `validateS3Credentials()` helper in `src/utils/storage.js` to verify connectivity and permissions during startup or CI checks.

4) Security best practices
- Prefer IAM roles (instance/profile/task role) over embedding secrets.
- Limit the allowed prefix (e.g., `payslips/*`).
- Enable server-side encryption on the bucket (SSE-S3 or SSE-KMS) and restrict KMS key usage to needed principals.
- Enable S3 bucket logging and set lifecycle rules for retention.
