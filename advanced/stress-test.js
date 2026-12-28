
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const responseTime = new Trend('custom_response_time', true);
const errorRate = new Rate('custom_error_rate');

export const options = {
    stages: [
        { duration: '10s', target: 5 },
        { duration: '10s', target: 10 },
        { duration: '15s', target: 20 },
        { duration: '10s', target: 10 },
        { duration: '5s', target: 0 },
    ],

    thresholds: {
        http_req_duration: ['p(95)<1500'],
        http_req_failed: ['rate<0.05'],
        custom_error_rate: ['rate<0.05'],
        checks: ['rate>0.95'],
    },
};

export default function () {
    const response = http.get('https://test.k6.io/');

    responseTime.add(response.timings.duration);
    errorRate.add(response.status !== 200);

    check(response, {
        'Status is 200': (r) => r.status === 200,
        'Response below 1500ms': (r) => r.timings.duration < 1500,
    });

    sleep(2);
}

export function handleSummary(data) {
    return {
        'reports/stress-results.json': JSON.stringify(data, null, 2),
        stdout: JSON.stringify(data.metrics, null, 2),
    };
}
