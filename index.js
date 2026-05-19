const express = require('express');
const path = require('path');
const captcha = require('./utils/captcha');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/** 生成滑动验证码 */
app.get('/api/captcha/generate', (_req, res) => {
  try {
    const data = captcha.generate();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: '生成验证码失败' });
  }
});

/** 校验滑动结果（由后端判断是否正确） */
app.post('/api/captcha/verify', (req, res) => {
  const { token, x, durationMs } = req.body || {};

  if (!token || typeof x !== 'number') {
    return res.json({ success: false, message: '参数无效' });
  }

  const result = captcha.verify(token, x, durationMs);
  res.json(result);
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});
