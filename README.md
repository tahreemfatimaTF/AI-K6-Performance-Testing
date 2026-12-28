
# AI-Powered Advanced K6 Performance Testing

## Project Overview
An advanced performance testing project integrating K6,
Node.js and Gemma 3 AI through Ollama for automated
performance analysis and intelligent reporting.

## Features
- Smoke Testing
- Load Testing
- Stress Testing
- Spike Testing
- Multiple Concurrent Scenarios
- Custom Performance Metrics
- Automated Threshold Validation
- AI-Powered Performance Analysis
- Potential Bottleneck Detection
- AI-Generated Recommendations
- Automated HTML Dashboard

## Technologies
- Grafana K6
- JavaScript
- Node.js
- Ollama
- Gemma 3:4B
- HTML and CSS
- Git and GitHub

## Advanced Test Results

| Test | Average | P95 | HTTP Error Rate | Status |
|---|---|---|---|---|
| Stress | 234.36 ms | 275.35 ms | 0% | PASS |
| Spike | 241.87 ms | 301.46 ms | 0% | PASS |
| Multiple Scenarios | 249.41 ms | 317.08 ms | 0% | PASS |

Total completed iterations: 449

## Prerequisites
- K6
- Node.js 22 or later
- Ollama running locally
- Gemma model: ollama pull gemma3:4b

## Execution Commands

Run advanced performance tests:

    k6 run advanced/stress-test.js
    k6 run advanced/spike-test.js
    k6 run advanced/scenario-test.js

Generate AI analysis:

    node ai/performance-analyzer.js

Generate HTML dashboard:

    node ai/generate-dashboard.js

Open reports/performance-dashboard.html in a browser.

## AI Integration
The local Gemma model analyzes actual K6 JSON results,
compares performance metrics, identifies potential
performance risks and generates improvement recommendations.

No paid AI API is required.

## Limitations
These are short, small-scale demonstration tests.
AI findings require QA validation and do not establish
confirmed root causes or production capacity.

## Author
Tahreem Fatima
