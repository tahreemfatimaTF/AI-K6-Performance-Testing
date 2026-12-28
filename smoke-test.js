import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    vus: 1,
    duration: '10s',
};

export default function () {
    const response = http.get('https://test.k6.io/');

    check(response, {
        'Status code is 200': (r) => r.status === 200,
        'Response time is below 1000ms': (r) => r.timings.duration < 1000,
    });

    sleep(1);
}