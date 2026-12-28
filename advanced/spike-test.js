
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const responseTime = new Trend('spike_response_time', true);
const errorRate = new Rate('spike_error_rate');

export const options = {
    stages: [
        { duration: '5s', target: 2 },
        { duration: '5s', target: 20 },
        { duration: '10s', target: 20 },
        { duration: '5s', target: 2 },
        { duration: '5s', target: 0 },
    ],

    thresholds: {
        http_req_duration: ['p(95)<2000'],
        http_req_failed: ['rate<0.05'],
        spike_error_rate: ['rate<0.05'],
        checks: ['rate>0.95'],
    },
};

export default function () {
    const response = http.get('https://test.k6.io/');

    responseTime.add(response.timings.duration);
    errorRate.add(response.status !== 200);

    check(response, {
        'Status is 200': (r) => r.status === 200,
        'Response below 2000ms': (r) => r.timings.duration < 2000,
    });

    sleep(2);
}

export function handleSummary(data) {
    return {
        'reports/spike-results.json': JSON.stringify(data, null, 2),
        stdout: JSON.stringify(data.metrics, null, 2),
    };
}
