/**
 * 滑动拼图验证码 - 前端交互逻辑
 *
 * 流程：打开弹窗 → 请求生成接口 → 拖动滑块 → 提交校验 → 成功/失败反馈
 * 注意：正确位置由后端判断，前端只负责采集滑动距离并提交
 */
(function () {
  const API = {
    generate: '/api/captcha/generate',
    verify: '/api/captcha/verify',
  };

  // DOM 元素引用
  const overlay = document.getElementById('captchaOverlay');
  const modal = document.getElementById('captchaModal');
  const closeBtn = document.getElementById('captchaClose');
  const openBtn = document.getElementById('openCaptcha');
  const refreshBtn = document.getElementById('captchaRefresh');
  const bgImg = document.getElementById('captchaBg');
  const pieceImg = document.getElementById('captchaPiece');
  const panel = document.getElementById('captchaPanel');
  const sliderWrap = document.getElementById('sliderWrap');
  const sliderBtn = document.getElementById('sliderBtn');
  const sliderTrack = document.getElementById('sliderTrack');
  const sliderTip = document.getElementById('sliderTip');
  const statusEl = document.getElementById('captchaStatus');
  const refreshMask = document.getElementById('refreshMask');
  const toast = document.getElementById('toast');

  /** 运行时状态 */
  let state = {
    token: null,           // 当前验证码 token，校验时带回后端
    puzzleY: 0,            // 拼图块垂直位置
    puzzleOffsetX: 0,      // 拼图块图片内边距，提交时需加到 slideX 上
    maxSlide: 0,             // 滑块最大可滑动距离
    dragging: false,         // 是否正在拖动
    startX: 0,               // 按下时鼠标/触摸 x
    startLeft: 0,            // 按下时滑块已有位移
    slideStartTime: 0,       // 首次按下时间，用于计算滑动耗时
    verified: false,         // 是否已通过验证
  };

  /** 顶部成功提示条 */
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }

  /** 更新弹窗底部状态文案（success / fail） */
  function setStatus(text, type) {
    statusEl.textContent = text || '';
    statusEl.className = 'captcha-status' + (type ? ' ' + type : '');
  }

  /** 重置滑块、轨道、拼图块位置到初始状态 */
  function resetSlider() {
    state.dragging = false;
    sliderBtn.style.left = '0px';
    sliderTrack.style.width = '0px';
    pieceImg.style.left = '0px';
    sliderWrap.classList.remove('success', 'fail');
    sliderTip.textContent = '向右滑动完成拼图';
    sliderTip.style.opacity = '1';
    sliderBtn.style.pointerEvents = '';
  }

  /** 向后端请求新一轮验证码，并渲染背景图与拼图块 */
  async function loadCaptcha() {
    refreshMask.classList.add('show');
    setStatus('加载中...', '');
    resetSlider();
    state.verified = false;

    try {
      const res = await fetch(API.generate);
      const data = await res.json();
      if (!data.success) throw new Error(data.message || '加载失败');

      const cap = data.data;
      state.token = cap.token;
      state.puzzleY = cap.puzzleY;
      state.puzzleOffsetX = cap.puzzleOffsetX || 0;
      state.maxSlide = cap.canvasWidth - cap.pieceSize - (cap.puzzleOffsetX || 0);
      state.slideStartTime = 0;

      bgImg.src = cap.bgImage;
      pieceImg.src = cap.puzzleImage;
      pieceImg.style.top = cap.puzzleY + 'px';
      pieceImg.style.width = cap.puzzleWidth + 'px';
      pieceImg.style.height = cap.puzzleHeight + 'px';

      setStatus('请拖动滑块完成拼图', '');
    } catch (e) {
      setStatus(e.message || '加载失败', 'fail');
    } finally {
      refreshMask.classList.remove('show');
    }
  }

  /**
   * 提交滑动结果给后端校验
   * @param {number} slideX - 缺口在背景上的 x（滑块位移 + puzzleOffsetX）
   */
  async function verify(slideX) {
    if (state.verified || !state.token) return;

    const durationMs = Date.now() - state.slideStartTime;

    try {
      const res = await fetch(API.verify, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: state.token,
          x: Math.round(slideX),
          durationMs,
        }),
      });
      const data = await res.json();

      if (data.success) {
        state.verified = true;
        sliderWrap.classList.add('success');
        sliderTip.textContent = '验证通过';
        sliderTip.style.opacity = '1';
        sliderBtn.style.pointerEvents = 'none';
        setStatus(data.message, 'success');
        setTimeout(() => {
          overlay.classList.remove('show');
          showToast('验证成功！');
        }, 600);
      } else {
        sliderWrap.classList.add('fail');
        setStatus(data.message, 'fail');
        // 失败后自动刷新，重新生成验证码
        setTimeout(() => {
          loadCaptcha();
        }, 800);
      }
    } catch {
      setStatus('网络错误，请重试', 'fail');
      setTimeout(loadCaptcha, 800);
    }
  }

  /** 开始拖动：记录起点，开始计时 */
  function onDragStart(clientX) {
    if (state.verified) return;
    state.dragging = true;
    state.startX = clientX;
    state.startLeft = parseInt(sliderBtn.style.left, 10) || 0;
    if (!state.slideStartTime) state.slideStartTime = Date.now();
    sliderTip.style.opacity = '0';
    sliderWrap.classList.remove('success', 'fail');
  }

  /** 拖动中：同步更新滑块、轨道、拼图块的水平位置 */
  function onDragMove(clientX) {
    if (!state.dragging || state.verified) return;

    const delta = clientX - state.startX;
    let left = state.startLeft + delta;
    left = Math.max(0, Math.min(left, state.maxSlide));

    sliderBtn.style.left = left + 'px';
    sliderTrack.style.width = left + 20 + 'px';
    pieceImg.style.left = left + 'px';
  }

  /** 松手：将最终位移换算为缺口 x 并提交校验 */
  function onDragEnd() {
    if (!state.dragging || state.verified) return;
    state.dragging = false;

    const slideX = parseInt(sliderBtn.style.left, 10) || 0;
    // 滑块位移 + 拼图内边距 = 缺口在背景上的 x 坐标
    verify(slideX + state.puzzleOffsetX);
  }

  // 鼠标拖动
  sliderBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    onDragStart(e.clientX);
  });
  document.addEventListener('mousemove', (e) => onDragMove(e.clientX));
  document.addEventListener('mouseup', onDragEnd);

  // 触摸拖动（移动端）
  sliderBtn.addEventListener('touchstart', (e) => {
    onDragStart(e.touches[0].clientX);
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (state.dragging) onDragMove(e.touches[0].clientX);
  }, { passive: true });
  document.addEventListener('touchend', onDragEnd);

  // 打开验证码弹窗
  openBtn.addEventListener('click', () => {
    overlay.classList.add('show');
    loadCaptcha();
  });

  // 关闭弹窗：点击关闭按钮或遮罩层
  closeBtn.addEventListener('click', () => overlay.classList.remove('show'));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('show');
  });
  modal.addEventListener('click', (e) => e.stopPropagation());

  // 刷新验证码
  refreshBtn.addEventListener('click', loadCaptcha);
})();
