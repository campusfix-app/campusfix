import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
stages: [
{ duration: '30s', target: 10 },
{ duration: '1m',  target: 50 },
{ duration: '1m',  target: 100 },
{ duration: '30s', target: 0 },
],
thresholds: {
http_req_failed: ['rate<0.01'],
http_req_duration: ['p(95)<1500'],
},
};

export default function () {
const res = http.get('https://campusfix-prqn.onrender.com/api/issues/mine');
check(res, {
'expected auth/status': (r) => r.status === 200 || r.status === 401,
});
sleep(1);
}
