The API is rate limited to 100 requests per minute per API key. Exceeding the limit returns HTTP 429; back off and retry after the time given in the Retry-After header.

To set up a webhook, go to Settings → Developers → Webhooks and add your endpoint URL. We send a signed POST request and expect a 200 response within five seconds.

Supported file upload types are PDF, PNG, JPG, and CSV, up to 25 MB per file. Larger files should be split before upload.

API keys are created under Settings → Developers → API keys. Treat keys as secrets; rotate a key immediately if it is exposed.
