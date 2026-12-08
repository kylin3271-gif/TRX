    // ============================================================
    // 1. 二维码
    // ============================================================
    var ADDRESS = 'TNLEi44dkCUhDpLbgXNDgL6QjDpoo4pAEQ';
    var QR_URL = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(ADDRESS) + '&bgcolor=ffffff&color=141a26&margin=10';
    var QR_THUMB_URL = 'https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=' + encodeURIComponent(ADDRESS) + '&bgcolor=ffffff&color=141a26&margin=10';

    var qrThumb = document.getElementById('qrThumb');
    var qrThumbImg = document.getElementById('qrThumbImg');
    var qrModal = document.getElementById('qrModal');
    var qrBigImg = document.getElementById('qrBigImg');
    var qrModalClose = document.getElementById('qrModalClose');

    qrThumbImg.src = QR_THUMB_URL;
    qrBigImg.src = QR_URL;

    qrThumb.addEventListener('click', function() {
        qrModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    qrModalClose.addEventListener('click', function() {
        qrModal.classList.remove('active');
        document.body.style.overflow = '';
    });

    qrModal.addEventListener('click', function(e) {
        if (e.target === this) {
            qrModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // ============================================================
    // 2. 复制功能 + 弹窗提示（多语言）
    // ============================================================
    var copyBtn = document.getElementById('copyBtn');
    var walletAddress = document.getElementById('walletAddress');
    var copyToast = document.getElementById('copyToast');
    var copyToastText = document.getElementById('copyToastText');
    var toastTimer = null;

    function showCopyToast(success, lang) {
        if (toastTimer) {
            clearTimeout(toastTimer);
            copyToast.classList.remove('show');
        }

        var t = translations[lang] || translations['zh-CN'];

        if (success) {
            copyToastText.textContent = t.copySuccess;
            copyToast.querySelector('.toast-icon').innerHTML = '<i class="fas fa-check-circle" style="color:#2ed573;"></i>';
        } else {
            copyToastText.textContent = t.copyFail;
            copyToast.querySelector('.toast-icon').innerHTML = '<i class="fas fa-exclamation-circle" style="color:#f59e0b;"></i>';
        }

        copyToast.classList.add('show');

        toastTimer = setTimeout(function() {
            copyToast.classList.remove('show');
            toastTimer = null;
        }, 2000);
    }

    copyBtn.addEventListener('click', function() {
        var addr = walletAddress.textContent;
        if (!addr) return;

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(addr).then(function() {
                showCopyToast(true, currentLang);
            }).catch(function() {
                fallbackCopy(addr);
            });
        } else {
            fallbackCopy(addr);
        }
    });

    function fallbackCopy(text) {
        try {
            var textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-9999px';
            textArea.style.top = '-9999px';
            document.body.appendChild(textArea);
            textArea.select();
            var success = document.execCommand('copy');
            document.body.removeChild(textArea);
            showCopyToast(success, currentLang);
        } catch (e) {
            showCopyToast(false, currentLang);
        }
    }

    copyToast.addEventListener('click', function() {
        if (toastTimer) {
            clearTimeout(toastTimer);
            toastTimer = null;
        }
        this.classList.remove('show');
    });

    // ============================================================
    // 3. 语言切换
    // ============================================================
    var langToggle = document.getElementById('langToggle');
    var langDropdown = document.getElementById('langDropdown');
    var langArrow = document.getElementById('langArrow');
    var langItems = document.querySelectorAll('.lang-dropdown .item');

    langToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        langDropdown.classList.toggle('open');
        langArrow.classList.toggle('open');
    });

    document.addEventListener('click', function(e) {
        var selector = document.getElementById('langSelector');
        if (!selector.contains(e.target)) {
            langDropdown.classList.remove('open');
            langArrow.classList.remove('open');
        }
    });

    // ============================================================
    // 4. 汇率数据 + 智能计算
    // ============================================================
    var currentRate = 1.003;
    var isSwapped = false;
    var currentLang = 'zh-CN';
    var isCalculating = false;
    var isClearing = false;

    var fromAmount = document.getElementById('fromAmount');
    var toAmount = document.getElementById('toAmount');
    var fromError = document.getElementById('fromError');
    var toError = document.getElementById('toError');
    var swapBtn = document.getElementById('swapToggle');
    var fromSymbol = document.getElementById('fromSymbol');
    var toSymbol = document.getElementById('toSymbol');
    var fromIcon = document.getElementById('fromIcon');
    var toIcon = document.getElementById('toIcon');

    // 多语言
    var translations = {
        'zh-CN': {
            title: 'TRX 兑换',
            fromPlaceholder: '输入金额',
            toPlaceholder: '得到数量',
            addressHint: '向此地址转账，6秒自动完成兑换',
            copy: '复制',
            copied: '已复制',
            modalHint: '扫描二维码转账',
            rule1Title: '仅支持去中心化钱包转账',
            rule1Desc: '请勿使用交易所提现',
            rule1Tag: '钱包转账',
            rule1Status: '提示',
            rule2Title: '最低付款 1 USDT',
            rule2Desc: '最低付款 50 TRX',
            rule2Tag: '最低兑换',
            rule2Status: '注意',
            telegram: '联系客服 @usdtchkkf',
            fromErrorMin: '最低 1 USDT',
            toErrorMin: '最低 50 TRX',
            toError200: '最低 50 TRX，您输入了 200',
            langLabel: '中文',
            copySuccess: '✅ 复制成功！',
            copyFail: '❌ 复制失败'
        },
        'en': {
            title: 'TRX Swap',
            fromPlaceholder: 'Enter amount',
            toPlaceholder: 'You get',
            addressHint: 'Transfer to this address, auto swap in 6s',
            copy: 'Copy',
            copied: 'Copied!',
            modalHint: 'Scan QR to transfer',
            rule1Title: 'Decentralized wallet only',
            rule1Desc: 'No exchange withdrawals',
            rule1Tag: 'Wallet transfer',
            rule1Status: 'Info',
            rule2Title: 'Minimum 1 USDT',
            rule2Desc: 'Minimum 50 TRX',
            rule2Tag: 'Min swap',
            rule2Status: 'Warning',
            telegram: 'Contact @usdtchkkf',
            fromErrorMin: 'Minimum 1 USDT',
            toErrorMin: 'Minimum 50 TRX',
            toError200: 'Minimum 50 TRX, you entered 200',
            langLabel: 'English',
            copySuccess: '✅ Copied!',
            copyFail: '❌ Copy failed'
        },
        'ja': {
            title: 'TRX スワップ',
            fromPlaceholder: '金額を入力',
            toPlaceholder: '受け取り数量',
            addressHint: 'このアドレスに送金、6秒で自動交換',
            copy: 'コピー',
            copied: 'コピー完了',
            modalHint: 'QRコードをスキャンして送金',
            rule1Title: '分散型ウォレットのみ対応',
            rule1Desc: '取引所からの出金は禁止',
            rule1Tag: 'ウォレット送金',
            rule1Status: '案内',
            rule2Title: '最低 1 USDT',
            rule2Desc: '最低 50 TRX',
            rule2Tag: '最低交換',
            rule2Status: '注意',
            telegram: 'お問い合わせ @usdtchkkf',
            fromErrorMin: '最低 1 USDT',
            toErrorMin: '最低 50 TRX',
            toError200: '最低 50 TRX、200を入力しました',
            langLabel: '日本語',
            copySuccess: '✅ コピー完了！',
            copyFail: '❌ コピー失敗'
        },
        'ko': {
            title: 'TRX 스왑',
            fromPlaceholder: '금액 입력',
            toPlaceholder: '받을 수량',
            addressHint: '이 주소로 전송, 6초 자동 스왑',
            copy: '복사',
            copied: '복사됨',
            modalHint: 'QR코드 스캔하여 전송',
            rule1Title: '탈중앙화 지갑만 지원',
            rule1Desc: '거래소 출금 금지',
            rule1Tag: '지갑 전송',
            rule1Status: '안내',
            rule2Title: '최소 1 USDT',
            rule2Desc: '최소 50 TRX',
            rule2Tag: '최소 교환',
            rule2Status: '주의',
            telegram: '문의 @usdtchkkf',
            fromErrorMin: '최소 1 USDT',
            toErrorMin: '최소 50 TRX',
            toError200: '최소 50 TRX, 200을 입력했습니다',
            langLabel: '한국어',
            copySuccess: '✅ 복사 완료!',
            copyFail: '❌ 복사 실패'
        },
        'es': {
            title: 'TRX Swap',
            fromPlaceholder: 'Ingrese cantidad',
            toPlaceholder: 'Cantidad recibida',
            addressHint: 'Transfiere a esta dirección, swap automático en 6s',
            copy: 'Copiar',
            copied: '¡Copiado!',
            modalHint: 'Escanea QR para transferir',
            rule1Title: 'Solo wallet descentralizada',
            rule1Desc: 'No retiros de exchange',
            rule1Tag: 'Transferencia wallet',
            rule1Status: 'Info',
            rule2Title: 'Mínimo 1 USDT',
            rule2Desc: 'Mínimo 50 TRX',
            rule2Tag: 'Intercambio mínimo',
            rule2Status: 'Aviso',
            telegram: 'Contacto @usdtchkkf',
            fromErrorMin: 'Mínimo 1 USDT',
            toErrorMin: 'Mínimo 50 TRX',
            toError200: 'Mínimo 50 TRX, ingresaste 200',
            langLabel: 'Español',
            copySuccess: '✅ ¡Copiado!',
            copyFail: '❌ Error al copiar'
        },
        'fr': {
            title: 'TRX Swap',
            fromPlaceholder: 'Entrez le montant',
            toPlaceholder: 'Quantité reçue',
            addressHint: 'Transférez à cette adresse, swap auto en 6s',
            copy: 'Copier',
            copied: 'Copié !',
            modalHint: 'Scannez le QR pour transférer',
            rule1Title: 'Wallet décentralisé uniquement',
            rule1Desc: 'Retraits d\'exchange interdits',
            rule1Tag: 'Transfert wallet',
            rule1Status: 'Info',
            rule2Title: 'Minimum 1 USDT',
            rule2Desc: 'Minimum 50 TRX',
            rule2Tag: 'Échange minimum',
            rule2Status: 'Attention',
            telegram: 'Contact @usdtchkkf',
            fromErrorMin: 'Minimum 1 USDT',
            toErrorMin: 'Minimum 50 TRX',
            toError200: 'Minimum 50 TRX, vous avez saisi 200',
            langLabel: 'Français',
            copySuccess: '✅ Copié !',
            copyFail: '❌ Échec de la copie'
        },
        'de': {
            title: 'TRX Swap',
            fromPlaceholder: 'Betrag eingeben',
            toPlaceholder: 'Erhaltene Menge',
            addressHint: 'Überweise an diese Adresse, automatischer Swap in 6s',
            copy: 'Kopieren',
            copied: 'Kopiert!',
            modalHint: 'QR scannen zum Überweisen',
            rule1Title: 'Nur dezentrale Wallet',
            rule1Desc: 'Keine Exchange-Abhebungen',
            rule1Tag: 'Wallet-Überweisung',
            rule1Status: 'Info',
            rule2Title: 'Minimum 1 USDT',
            rule2Desc: 'Minimum 50 TRX',
            rule2Tag: 'Mindesttausch',
            rule2Status: 'Achtung',
            telegram: 'Kontakt @usdtchkkf',
            fromErrorMin: 'Minimum 1 USDT',
            toErrorMin: 'Minimum 50 TRX',
            toError200: 'Minimum 50 TRX, Sie haben 200 eingegeben',
            langLabel: 'Deutsch',
            copySuccess: '✅ Kopiert!',
            copyFail: '❌ Kopieren fehlgeschlagen'
        },
        'ru': {
            title: 'TRX Swap',
            fromPlaceholder: 'Введите сумму',
            toPlaceholder: 'Получите количество',
            addressHint: 'Переведите на этот адрес, автоматический обмен за 6с',
            copy: 'Копировать',
            copied: 'Скопировано!',
            modalHint: 'Отсканируйте QR для перевода',
            rule1Title: 'Только децентрализованный кошелек',
            rule1Desc: 'Вывод с бирж запрещен',
            rule1Tag: 'Перевод с кошелька',
            rule1Status: 'Инфо',
            rule2Title: 'Минимум 1 USDT',
            rule2Desc: 'Минимум 50 TRX',
            rule2Tag: 'Минимальный обмен',
            rule2Status: 'Внимание',
            telegram: 'Контакты @usdtchkkf',
            fromErrorMin: 'Минимум 1 USDT',
            toErrorMin: 'Минимум 50 TRX',
            toError200: 'Минимум 50 TRX, вы ввели 200',
            langLabel: 'Русский',
            copySuccess: '✅ Скопировано!',
            copyFail: '❌ Ошибка копирования'
        },
        'ar': {
            title: 'مبادلة TRX',
            fromPlaceholder: 'أدخل المبلغ',
            toPlaceholder: 'الكمية المستلمة',
            addressHint: 'تحويل إلى هذا العنوان، تبادل تلقائي خلال 6 ثوان',
            copy: 'نسخ',
            copied: 'تم النسخ!',
            modalHint: 'امسح QR للتحويل',
            rule1Title: 'محفظة لامركزية فقط',
            rule1Desc: 'سحب البورصة ممنوع',
            rule1Tag: 'تحويل المحفظة',
            rule1Status: 'معلومات',
            rule2Title: 'الحد الأدنى 1 USDT',
            rule2Desc: 'الحد الأدنى 50 TRX',
            rule2Tag: 'الحد الأدنى للتبادل',
            rule2Status: 'انتباه',
            telegram: 'اتصل @usdtchkkf',
            fromErrorMin: 'الحد الأدنى 1 USDT',
            toErrorMin: 'الحد الأدنى 50 TRX',
            toError200: 'الحد الأدنى 50 TRX، لقد أدخلت 200',
            langLabel: 'العربية',
            copySuccess: '✅ تم النسخ!',
            copyFail: '❌ فشل النسخ'
        }
    };

    function switchLanguage(lang) {
        currentLang = lang;
        var t = translations[lang] || translations['zh-CN'];

        document.getElementById('pageTitle').textContent = t.title;
        document.getElementById('fromAmount').placeholder = t.fromPlaceholder;
        document.getElementById('toAmount').placeholder = t.toPlaceholder;
        document.getElementById('addressHint').innerHTML = '<i class="fas fa-arrow-right"></i> ' + t.addressHint;
        document.getElementById('copyBtn').innerHTML = '<i class="fas fa-copy"></i> ' + t.copy;
        document.getElementById('modalHint').textContent = t.modalHint;
        document.getElementById('rule1Title').textContent = t.rule1Title;
        document.getElementById('rule1Desc').textContent = t.rule1Desc;
        document.getElementById('rule1Tag').textContent = t.rule1Tag;
        document.getElementById('rule1Status').textContent = t.rule1Status;
        document.getElementById('rule2Title').textContent = t.rule2Title;
        document.getElementById('rule2Desc').textContent = t.rule2Desc;
        document.getElementById('rule2Tag').textContent = t.rule2Tag;
        document.getElementById('rule2Status').textContent = t.rule2Status;
        document.getElementById('telegramText').innerHTML = t.telegram;
        document.getElementById('currentLangLabel').textContent = t.langLabel;

        document.querySelectorAll('.lang-dropdown .item .check-icon').forEach(function(el) {
            el.classList.remove('active');
        });
        var activeCheck = document.getElementById('check-' + lang);
        if (activeCheck) {
            activeCheck.classList.add('active');
        }

        if (fromAmount.value !== '') validateFromOnly();
        if (toAmount.value !== '' && isSwapped) validateToOnly();
    }

    // ============================================================
    // 核心计算函数
    // ============================================================
    function calculate() {
        if (isCalculating || isClearing) return;
        isCalculating = true;

        var fromVal = parseFloat(fromAmount.value);
        var toVal = parseFloat(toAmount.value);
        
        var rate = currentRate;
        rate1 = rate * 0.93
        rate2 = (1/rate) * 0.93

        var activeElement = document.activeElement;
        var isFromFocused = activeElement === fromAmount;
        var isToFocused = activeElement === toAmount;

        if (fromAmount.value === '' && toAmount.value === '') {
            fromError.classList.remove('show');
            toError.classList.remove('show');
            isCalculating = false;
            return;
        }

        
        if (fromAmount.value !== '' && (isFromFocused || !isToFocused)) {
            if (!isNaN(fromVal) && fromVal > 0) {
                var result = isSwapped ? fromVal* rate2 : fromVal * rate1; 
                
                toAmount.value = result.toFixed(4);
                validateFromOnly();
                toError.classList.remove('show');
            } else if (fromAmount.value !== '' && isNaN(fromVal)) {
                toAmount.value = '';
            }
        } else if (toAmount.value !== '' && (isToFocused || !isFromFocused)) {
            if (!isNaN(toVal) && toVal > 0) {
                var result2 = isSwapped ? toVal * rate1 : toVal* rate2;
                
                fromAmount.value = result2.toFixed(4);
                validateToOnly();
                fromError.classList.remove('show');
            } else if (toAmount.value !== '' && isNaN(toVal)) {
                fromAmount.value = '';
            }
        }

        isCalculating = false;
    }

    function validateFromOnly() {
        var val = parseFloat(fromAmount.value);
        if (fromAmount.value.trim() === '') {
            fromError.classList.remove('show');
            return;
        }
        var t = translations[currentLang] || translations['zh-CN'];

        if (isSwapped) {
            if (isNaN(val) || val < 300) {
                fromError.textContent = '⚠️ ' + t.toErrorMin;
                fromError.classList.add('show');
            } else {
                fromError.classList.remove('show');
            }
            if (val === 200) {
                fromError.textContent = '⚠️ ' + t.toError200;
                fromError.classList.add('show');
            }
        } else {
            if (isNaN(val) || val < 1) {
                fromError.textContent = '⚠️ ' + t.fromErrorMin;
                fromError.classList.add('show');
            } else {
                fromError.classList.remove('show');
            }
        }
    }

    function validateToOnly() {
        var val = parseFloat(toAmount.value);
        if (toAmount.value.trim() === '') {
            toError.classList.remove('show');
            return;
        }
        toError.classList.remove('show');
    }

    function validateFrom() {
        validateFromOnly();
    }
    function validateTo() {
        validateToOnly();
    }

    fromAmount.addEventListener('focus', function() {
        if (this.value !== '') {
            isClearing = true;
            this.value = '';
            toAmount.value = '';
            fromError.classList.remove('show');
            toError.classList.remove('show');
            isClearing = false;
        }
    });

    toAmount.addEventListener('focus', function() {
        if (this.value !== '') {
            isClearing = true;
            this.value = '';
            fromAmount.value = '';
            fromError.classList.remove('show');
            toError.classList.remove('show');
            isClearing = false;
        }
    });

    swapBtn.addEventListener('click', function() {
        isSwapped = !isSwapped;
        this.classList.toggle('rotated');

        var tempSymbol = fromSymbol.textContent;
        fromSymbol.textContent = toSymbol.textContent;
        toSymbol.textContent = tempSymbol;

        var tempIcon = fromIcon.className;
        var tempIconHtml = fromIcon.innerHTML;
        fromIcon.className = toIcon.className;
        fromIcon.innerHTML = toIcon.innerHTML;
        toIcon.className = tempIcon;
        toIcon.innerHTML = tempIconHtml;

        fromError.classList.remove('show');
        toError.classList.remove('show');

        var tempValue = fromAmount.value;
        fromAmount.value = toAmount.value;
        toAmount.value = tempValue;

        setTimeout(function() {
            calculate();
            if (fromAmount.value !== '') {
                validateFromOnly();
            }
        }, 50);
    });

    fromAmount.addEventListener('input', function() {
        if (!isClearing) {
            calculate();
        }
    });

    toAmount.addEventListener('input', function() {
        if (!isClearing) {
            calculate();
        }
    });

    fromAmount.addEventListener('blur', function() {
        validateFromOnly();
    });

    toAmount.addEventListener('blur', function() {
        validateToOnly();
    });

    async function fetchHuobiRate() {
        try {
            const response = await fetch('https://api.huobi.pro/market/trade?symbol=trxusdt');
            const data = await response.json();
            
            console.log("data=", data)
            
            if(data.status === "ok" && data.tick) {
                if(data.tick['data'] && data.tick['data'][0] && data.tick['data'][0].price) {
                    let trx_to_usdt = data.tick['data'][0].price
                    let usdt_to_trx = 1 / trx_to_usdt
                    
                    
                    currentRate = usdt_to_trx
                     
                    calculate();
                    return currentRate;
                } else {
                    throw new Error('未找到 TRX/USDT 交易对');
                }
            } else {
                throw new Error('API 返回状态异常')
            }
        } catch (error) {
            console.error('获取汇率失败:', error);
            currentRate = 1.003;
            return null;
        }

        /*try {
            var response = await fetch('https://api.huobi.pro/market/tickers');
            var data = await response.json();

            if (data.status === 'ok' && data.data) {
                var trxTicker = data.data.find(function(item) { return item.symbol === 'trxusdt'; });
                if (trxTicker) {
                    currentRate = parseFloat(trxTicker.lastPrice);
                    if (fromAmount.value !== '' || toAmount.value !== '') {
                        calculate();
                    }
                    return currentRate;
                }
                throw new Error('未找到 TRX/USDT 交易对');
            }
            throw new Error('API 返回状态异常');
        } catch (error) {
            console.error('获取汇率失败:', error);
            currentRate = 1.003;
            return null;
        }*/
    }

    langItems.forEach(function(item) {
        item.addEventListener('click', function(e) {
            e.stopPropagation();
            var lang = this.getAttribute('data-lang');
            if (lang) {
                switchLanguage(lang);
                langDropdown.classList.remove('open');
                langArrow.classList.remove('open');
            }
        });
    });

    switchLanguage('zh-CN');
    fetchHuobiRate().then(function() {});
