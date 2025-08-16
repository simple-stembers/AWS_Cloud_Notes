
-------Cloud Notes-------

This is a small note taking and sharing app to showcase my AWS skills.
API Gateway -> Lambda -> DynamoDB with S3 static site fronted by CloudFront for HTTPS connection

Live - https://d180l2di8wn9ke.cloudfront.net/
API Base - https://dtia69vttc.execute-api.eu-west-1.amazonaws.com
Region - eu-west-1

-Features-
Basic CRUD operations for notes
Serverless, auto-scalable and low-maintenance stack
Inline edit/save UI for notes

-Tech Stack-
Frontend - HTML, JS, S3 static site and CloudFront
Backend - AWS Lambda (Node.js 18, AWS SDK v3)
API - API Gateway
Database - DynamoDB
Ops - CloudWatch Logs, AWS CLI/SAM, PowerShell

-Troubleshooting-
MalformedPolicy due to JSON encoding, issue due to using PowerShell 5.1 instead of 7.0
Many browsers don't like connecting to HTTP, so swapped to using CloudFront to use HTTPS

-Next Steps-
This was really only intended as a small demo, but I might potentially come back to it to improve some features.
Generally what I would consider adding at the moment would be:
- Create a single deployment script to showcase the powershell commands
- Better UI
- Ability to upload images/gifs
- User authentication
- HTTPS via a custom domain rather than using CloudFront

If you have any suggestions or feedback, put a note on the app and I'll consider coming back to add the feature.

Thanks for checking it out.

MIT Licence @ Step Chambers