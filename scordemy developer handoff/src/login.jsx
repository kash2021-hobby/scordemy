/* Login — phone + OTP, role auto-detected. Works in phone + web layouts. */
const DEMO_NUMS = [
  ['9864012345', 'Student', 'Ankita Bora'],
  ['9864000002', 'Teacher', 'Kaushik Sir'],
  ['9864000003', 'Counselor', 'Pranjal Das'],
  ['9864000004', 'Admin', 'Scordemy Ops'],
];

function LoginForm({ lang, onLogin, preset, web }) {
  const t = STR[lang];
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState(preset || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [detected, setDetected] = useState(null);
  const refs = useRef([]);
  const valid = /^[6-9]\d{9}$/.test(phone);

  useEffect(() => { setPhone(preset || ''); setStep('phone'); setOtp(['', '', '', '', '', '']); setDetected(null); }, [preset]);
  useEffect(() => { if (step !== 'otp') return; const i = setInterval(() => setTimer((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(i); }, [step]);

  const send = () => { setStep('otp'); setTimer(30); setTimeout(() => refs.current[0]?.focus(), 50); };
  const setDigit = (i, v) => {
    v = v.replace(/\D/g, '');
    if (v.length > 1) { const arr = v.slice(0, 6).split(''); const n = [...otp]; arr.forEach((d, k) => { if (i + k < 6) n[i + k] = d; }); setOtp(n); refs.current[Math.min(5, i + arr.length)]?.focus(); return; }
    const n = [...otp]; n[i] = v; setOtp(n); if (v && i < 5) refs.current[i + 1]?.focus();
  };
  const autofill = () => setOtp(['4', '8', '2', '9', '1', '6']);
  const verify = () => {
    const acc = SD.ACCOUNTS[phone] || { role: 'student', id: 'S1', isNew: true };
    setDetected(acc.role);
    setTimeout(() => onLogin(acc.role), 900);
  };
  const full = otp.every((d) => d);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {step === 'phone' && <>
        <div>
          <h2 style={{ margin: 0, fontSize: web ? 28 : 24, letterSpacing: '-.02em' }}>{t.login}</h2>
          <p className="mut" style={{ margin: '6px 0 0', fontSize: 14 }}>One login for students, teachers, counselors and admins. We'll open the right space for you.</p>
        </div>
        <div className="field">
          <label>{t.phone}</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="inp" style={{ display: 'flex', alignItems: 'center', width: 70, fontWeight: 700, color: 'var(--mut)' }}>+91</div>
            <input className="inp" style={{ flex: 1, letterSpacing: '.06em', fontWeight: 600 }} inputMode="numeric" maxLength={10} value={phone} placeholder="98640 12345" onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
          </div>
        </div>
        <button className="btn block" disabled={!valid} onClick={send}>{t.sendOtp}</button>
        <div>
          <div className="lbl" style={{ marginBottom: 8 }}>Demo accounts · tap to fill</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {DEMO_NUMS.map(([n, r, nm]) => (
              <button key={n} onClick={() => setPhone(n)} style={{ textAlign: 'left', padding: '9px 11px', borderRadius: 12, border: '1px solid ' + (phone === n ? 'var(--blue)' : 'var(--line)'), background: phone === n ? 'var(--blueXL)' : '#fff' }}>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>{r}</div>
                <div className="mono xs mut">{n.slice(0, 5)} {n.slice(5)}</div>
              </button>
            ))}
          </div>
        </div>
      </>}
      {step === 'otp' && !detected && <>
        <button onClick={() => setStep('phone')} className="row small" style={{ color: 'var(--blue)', fontWeight: 600 }}><Icon n="chevL" s={16} />Change number</button>
        <div>
          <h2 style={{ margin: 0, fontSize: web ? 28 : 24, letterSpacing: '-.02em' }}>Verify OTP</h2>
          <p className="mut" style={{ margin: '6px 0 0', fontSize: 14 }}>{t.otpSent} <b style={{ color: 'var(--ink)' }}>+91 {phone.slice(0, 5)} {phone.slice(5)}</b></p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {otp.map((d, i) => (
            <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric" maxLength={6}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus(); }}
              className="inp" style={{ width: 0, flex: 1, height: 54, textAlign: 'center', fontSize: 22, fontWeight: 800, padding: 0 }} />
          ))}
        </div>
        <div className="row small" style={{ justifyContent: 'space-between' }}>
          <button onClick={autofill} className="chip blue" style={{ height: 28 }}><Icon n="msg" s={13} />Autofill from SMS</button>
          <span className="mut">{timer > 0 ? `Resend in 0:${String(timer).padStart(2, '0')}` : <button style={{ color: 'var(--blue)', fontWeight: 600 }} onClick={() => setTimer(30)}>Resend OTP</button>}</span>
        </div>
        <button className="btn block" disabled={!full} onClick={verify}>{t.verify}</button>
      </>}
      {detected && (
        <div style={{ textAlign: 'center', padding: '30px 0' }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--greenL)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}><Icon n="check" s={30} w={2.6} /></div>
          <div className="lbl">Role detected</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4, textTransform: 'capitalize' }}>Signing in as {detected}</div>
          <div className="mut small pulse" style={{ marginTop: 6 }}>Opening your workspace…</div>
        </div>
      )}
    </div>
  );
}

function LoginPhone({ lang, onLogin, preset }) {
  const t = STR[lang];
  return (
    <div className="app" style={{ background: '#fff' }}>
      <div className="hero" style={{ padding: '0 0 26px', flex: 'none' }}>
        <StatusBar dark />
        <div style={{ padding: '18px 24px 0', position: 'relative', zIndex: 1 }}>
          <div style={{ background: '#fff', display: 'inline-block', borderRadius: 10, padding: '6px 10px' }}><Logo h={30} /></div>
          <h1 style={{ margin: '26px 0 6px', fontSize: 30, lineHeight: 1.1, letterSpacing: '-.02em' }}>{t.tagline}</h1>
          <p className="mut" style={{ margin: 0, fontSize: 14 }}>{t.tag2}</p>
          <div className="row" style={{ gap: 18, marginTop: 18, fontSize: 12.5 }}>
            <span><b style={{ fontSize: 15 }}>5 lakh+</b> <span className="mut">learners</span></span>
            <span><b style={{ fontSize: 15 }}>170+</b> <span className="mut">ADRE selections</span></span>
          </div>
        </div>
      </div>
      <div className="scroll" style={{ padding: '22px 22px 30px', marginTop: -14, background: '#fff', borderRadius: '20px 20px 0 0', position: 'relative', zIndex: 2 }}>
        <LoginForm lang={lang} onLogin={onLogin} preset={preset} />
      </div>
    </div>
  );
}

function LoginWeb({ lang, onLogin, preset }) {
  const t = STR[lang];
  return (
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.1fr 1fr', minHeight: 0 }}>
      <div className="hero" style={{ padding: '48px 56px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: '#fff', alignSelf: 'flex-start', borderRadius: 10, padding: '7px 12px', position: 'relative', zIndex: 1 }}><Logo h={34} /></div>
        <div style={{ marginTop: 'auto', position: 'relative', zIndex: 1 }}>
          <span className="chip amber" style={{ marginBottom: 18 }}>Buy any batch, get 5 courses free · ends 30 Nov</span>
          <h1 style={{ fontSize: 50, lineHeight: 1.04, margin: '0 0 14px', letterSpacing: '-.03em' }}>{t.tagline}<br /><span style={{ color: '#7DB8EA' }}>Start the right batch today.</span></h1>
          <p className="mut" style={{ fontSize: 16, maxWidth: 440, margin: 0 }}>Live and recorded classes, timestamped doubts, weekly mocks with All-Assam rank, and a daily Current Affairs book.</p>
          <div className="row" style={{ gap: 30, marginTop: 34 }}>
            {[['5 lakh+', 'learners in Assam'], ['170+', 'ADRE 1.0 selections'], ['509K', 'YouTube subscribers']].map(([a, b]) => (
              <div key={a}><div style={{ fontSize: 24, fontWeight: 800 }}>{a}</div><div className="mut small">{b}</div></div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, overflow: 'auto' }}>
        <div style={{ width: 400 }}><LoginForm lang={lang} onLogin={onLogin} preset={preset} web /></div>
      </div>
    </div>
  );
}

Object.assign(window, { LoginPhone, LoginWeb });
