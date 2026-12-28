
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

const homeTime = new Trend('homepage_response_time', true);
const newsTime = new Trend('news_response_time', true);
const errorRate = new Rate('business_error_rate');
const successfulRequests = new Counter('successful_requests');

export const options = {
    scenarios: {
        regular_users: {
            executor: 'constant-vus',
            vus: 5,
            duration: '30s',
            exec: 'browseHomepage',
        },
        increasing_users: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '10s', target: 5 },
                { duration: '10s', target: 10 },
                { duration: '10s', target: 0 },
            ],
            exec: 'browseNews',
        },
    },

    thresholds: {
        http_req_duration: ['p(95)<1500'],
        http_req_failed: ['rate<0.05'],
        homepage_response_time: ['p(95)<1500'],
        news_response_time: ['p(95)<1500'],
        business_error_rate: ['rate<0.05'],
        checks: ['rate>0.95'],
    },
};

function validate(response, metric) {
    metric.add(response.timings.duration);

    const success = check(response, {
        'Status is 200': (r) => r.status === 200,
        'Response below 1500ms': (r) =>
            r.timings.duration < 1500,
    });

    errorRate.add(!success);

    if (success) {
        successfulRequests.add(1);
    }

    sleep(2);
}

export function browseHomepage() {
    const response = http.get('https://test.k6.io/');
    validate(response, homeTime);
}

export function browseNews() {
    const response = http.get('https://test.k6.io/news.php');
    validate(response, newsTime);
}

export function handleSummary(data) {
    return {
        'reports/scenario-results.json':
            JSON.stringify(data, null, 2),
        stdout: JSON.stringify(data.metrics, null, 2),
    };
}
