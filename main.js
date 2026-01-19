// js/main.js
class Magazine {
    constructor() {
        this.currentPage = 0;
        this.totalPages = 12; // الصفحات من 0 إلى 11
        this.isAnimating = false;
        this.flipSoundEnabled = true;
        this.animationsEnabled = true;
        this.darkMode = false;
        this.readingMode = false;
        this.audioEnabled = false;
        
        this.init();
    }

    init() {
        this.setupPageIndicator();
        this.setupNavigation();
        this.setupEventListeners();
        this.setupSettings();
        this.setupAudio();
        this.hidePreloader();
        this.updateVisitorCount();
    }

    setupPageIndicator() {
        const indicatorDots = document.getElementById('indicatorDots');
        indicatorDots.innerHTML = '';
        
        for (let i = 0; i < this.totalPages; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot';
            dot.dataset.page = i;
            dot.addEventListener('click', () => this.goToPage(i));
            indicatorDots.appendChild(dot);
        }
        
        this.updateIndicator();
    }

    setupNavigation() {
        // التنقل بالأسهم
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === 'Right') {
                this.prevPage();
            } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
                this.nextPage();
            } else if (e.key === 'Home') {
                this.goToPage(0);
            } else if (e.key === 'End') {
                this.goToPage(this.totalPages - 1);
            } else if (e.key >= 0 && e.key <= 9) {
                const page = parseInt(e.key);
                if (page >= 0 && page < this.totalPages) {
                    this.goToPage(page);
                }
            }
        });

        // التنقل بالسحب (للأجهزة التي تدعم اللمس)
        let startX = 0;
        const container = document.getElementById('pagesContainer');
        
        container.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        });

        container.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX;
            const diff = startX - endX;
            
            if (Math.abs(diff) > 50) { // حد السحب
                if (diff > 0) {
                    this.nextPage(); // سحب لليسار
                } else {
                    this.prevPage(); // سحب لليمين
                }
            }
        });
    }

    setupEventListeners() {
        // إغلاق النوافذ عند النقر خارجها
        document.addEventListener('click', (e) => {
            const modal = document.getElementById('detailModal');
            if (!e.target.closest('.modal-content') && !e.target.closest('[onclick*="showTalentDetail"]')) {
                this.closeDetailModal();
            }
        });

        // تحديث المؤشر عند التمرير
        window.addEventListener('scroll', () => this.updateIndicator());
    }

    setupSettings() {
        // إعدادات الصوت
        document.getElementById('flipSound').addEventListener('change', (e) => {
            this.flipSoundEnabled = e.target.checked;
        });

        // إعدادات الأنيميشن
        document.getElementById('animations').addEventListener('change', (e) => {
            this.animationsEnabled = e.target.checked;
            document.body.classList.toggle('no-animations', !this.animationsEnabled);
        });

        // الوضع الليلي
        document.getElementById('darkMode').addEventListener('change', (e) => {
            this.darkMode = e.target.checked;
            document.body.classList.toggle('dark-mode', this.darkMode);
        });

        // وضع القراءة
        document.getElementById('readingMode').addEventListener('change', (e) => {
            this.readingMode = e.target.checked;
            document.body.classList.toggle('reading-mode', this.readingMode);
        });
    }

    setupAudio() {
        const audioToggle = document.getElementById('audioToggle');
        const visualizer = document.getElementById('audioVisualizer');
        
        audioToggle.addEventListener('click', () => {
            this.audioEnabled = !this.audioEnabled;
            audioToggle.classList.toggle('active', this.audioEnabled);
            
            if (this.audioEnabled) {
                this.createAudioVisualizer(visualizer);
            } else {
                this.stopAudioVisualizer(visualizer);
            }
        });
    }

    createAudioVisualizer(container) {
        // محاكاة مؤشر صوتي
        container.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const bar = document.createElement('div');
            bar.className = 'audio-bar';
            bar.style.height = `${Math.random() * 60 + 10}px`;
            bar.style.animationDelay = `${i * 0.1}s`;
            container.appendChild(bar);
        }
    }

    stopAudioVisualizer(container) {
        container.innerHTML = '';
    }

    playFlipSound() {
        if (!this.flipSoundEnabled) return;
        
        // إنشاء صوت قلب الصفحة
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 600;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    showNotification(message) {
        // إزالة الإشعارات السابقة
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(n => n.remove());
        
        // إنشاء إشعار جديد
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-info-circle"></i>
                <span>${message}</span>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, var(--ocean-blue), var(--wave));
            color: var(--cream);
            padding: 15px 30px;
            border-radius: var(--border-radius-full);
            box-shadow: var(--shadow-heavy);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 600;
        `;
        
        document.body.appendChild(notification);
        
        // إزالة الإشعار بعد 3 ثواني
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(-50%) translateY(-20px)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    nextPage() {
        if (this.currentPage < this.totalPages - 1 && !this.isAnimating) {
            this.goToPage(this.currentPage + 1);
        } else if (this.currentPage === this.totalPages - 1) {
            this.showNotification('هذه الصفحة الأخيرة من المجلة 📖');
        }
    }

    prevPage() {
        if (this.currentPage > 0 && !this.isAnimating) {
            this.goToPage(this.currentPage - 1);
        } else if (this.currentPage === 0) {
            this.showNotification('هذه الصفحة الأولى من المجلة 📖');
        }
    }

    goToPage(pageNumber) {
        if (this.isAnimating || pageNumber < 0 || pageNumber >= this.totalPages) {
            return;
        }

        this.isAnimating = true;
        
        // تشغيل صوت القلب
        this.playFlipSound();
        
        const currentPage = document.querySelector('.magazine-3d-page.active');
        const targetPage = document.getElementById(`page-${pageNumber}`);
        
        if (!currentPage || !targetPage) {
            this.isAnimating = false;
            return;
        }

        // إضافة تأثير الخروج للصفحة الحالية
        currentPage.classList.remove('active');
        currentPage.classList.add('leaving');
        
        // إضافة تأثير الدخول للصفحة الجديدة
        setTimeout(() => {
            targetPage.classList.add('active');
            targetPage.classList.remove('leaving');
            
            // إزالة تأثير الخروج من الصفحة السابقة
            currentPage.classList.remove('leaving');
            
            // تحديث الصفحة الحالية
            this.currentPage = pageNumber;
            
            // تحديث المؤشر
            this.updateIndicator();
            
            // تشغيل أنيميشين العناصر في الصفحة الجديدة
            this.animatePageElements(targetPage);
            
            this.isAnimating = false;
        }, 500); // نصف مدة الأنيميشن
    }

    animatePageElements(page) {
        if (!this.animationsEnabled) return;
        
        const elements = page.querySelectorAll('[data-animate]');
        elements.forEach((el, index) => {
            el.style.animationDelay = `${index * 0.1}s`;
            el.classList.add('animated');
        });
    }

    updateIndicator() {
        // تحديث النقاط
        const dots = document.querySelectorAll('.indicator-dots .dot');
        dots.forEach((dot, index) => {
            if (index === this.currentPage) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
        
        // تحديث شريط التقدم
        const progressFill = document.getElementById('progressFill');
        if (progressFill) {
            const progress = ((this.currentPage + 1) / this.totalPages) * 100;
            progressFill.style.height = `${progress}%`;
        }
        
        // تحديث نص المؤشر
        const indicatorText = document.getElementById('indicatorText');
        if (indicatorText) {
            indicatorText.textContent = `الصفحة ${this.currentPage + 1}`;
        }
        
        // إظهار/إخفاء أزرار التنقل
        this.updateNavButtons();
    }

    updateNavButtons() {
        const prevBtn = document.querySelector('.prev-btn');
        const nextBtn = document.querySelector('.next-btn');
        
        if (this.currentPage === 0) {
            prevBtn.style.opacity = '0.5';
            prevBtn.style.pointerEvents = 'none';
        } else {
            prevBtn.style.opacity = '1';
            prevBtn.style.pointerEvents = 'auto';
        }
        
        if (this.currentPage === this.totalPages - 1) {
            nextBtn.style.opacity = '0.5';
            nextBtn.style.pointerEvents = 'none';
        } else {
            nextBtn.style.opacity = '1';
            nextBtn.style.pointerEvents = 'auto';
        }
    }

    hidePreloader() {
        const preloader = document.getElementById('preloader');
        const loaderBar = document.getElementById('loaderBar');
        const loaderText = document.getElementById('loaderText');
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 100) progress = 100;
            
            if (loaderBar) loaderBar.style.width = `${progress}%`;
            if (loaderText) loaderText.textContent = `${Math.round(progress)}%`;
            
            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    preloader.style.opacity = '0';
                    preloader.style.visibility = 'hidden';
                    
                    // بدء أنيميشين العناصر في الصفحة الأولى
                    this.animatePageElements(document.getElementById('page-0'));
                }, 500);
            }
        }, 100);
    }

    updateVisitorCount() {
        const visitorCount = document.getElementById('visitorCount');
        if (!visitorCount) return;
        
        // محاكاة زيادة عدد الزوار
        let count = parseInt(visitorCount.textContent.replace(/,/g, ''));
        
        setInterval(() => {
            count += Math.floor(Math.random() * 3);
            visitorCount.textContent = count.toLocaleString();
        }, 10000);
    }

    closeDetailModal() {
        const modal = document.getElementById('detailModal');
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

// تهيئة المجلة عند تحميل الصفحة
let magazine;

document.addEventListener('DOMContentLoaded', () => {
    magazine = new Magazine();
    
    // جعل الكائن magazine متاحاً عالمياً للدوال الموجودة في HTML
    window.magazine = magazine;
    
    // إضافة الأنماط الديناميكية
    addDynamicStyles();
});

// إضافة أنماط CSS ديناميكية
function addDynamicStyles() {
    const styles = `
        .no-animations * {
            animation: none !important;
            transition: none !important;
        }
        
        .dark-mode {
            background: linear-gradient(135deg, #1a1f0f 0%, #282C15 100%) !important;
            color: #E5DECA !important;
        }
        
        .dark-mode .magazine-frame,
        .dark-mode .page-3d-inner,
        .dark-mode .speech-3d-card {
            background: linear-gradient(135deg, rgba(40, 44, 21, 0.95), rgba(26, 31, 15, 0.9)) !important;
            color: #E5DECA !important;
        }
        
        .reading-mode {
            font-size: 18px !important;
            line-height: 1.8 !important;
        }
        
        .reading-mode .magazine-3d-container {
            max-width: 800px !important;
            margin: 0 auto !important;
        }
        
        .audio-bar {
            width: 3px;
            background: linear-gradient(to top, var(--ocean-blue), var(--wave));
            margin: 0 2px;
            border-radius: 2px;
            animation: audioPulse 1s ease-in-out infinite;
        }
        
        @keyframes audioPulse {
            0%, 100% { transform: scaleY(0.5); opacity: 0.5; }
            50% { transform: scaleY(1); opacity: 1; }
        }
        
        .notification {
            animation: fadeInUp 0.5s ease, fadeOutUp 0.5s ease 2.5s forwards !important;
        }
        
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateX(-50%) translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
        }
        
        @keyframes fadeOutUp {
            from {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
            to {
                opacity: 0;
                transform: translateX(-50%) translateY(-20px);
            }
        }
        
        /* أنماط للأجهزة المحمولة */
        @media (max-width: 768px) {
            .magazine-3d-container {
                margin: 0 20px !important;
            }
            
            .advanced-nav-btn {
                width: 60px !important;
                height: 60px !important;
            }
            
            .prev-btn {
                right: -30px !important;
            }
            
            .next-btn {
                left: -30px !important;
            }
            
            .magazine-title-3d {
                font-size: 3rem !important;
            }
            
            .title-line-2 {
                font-size: 4rem !important;
            }
            
            .toc-grid-3d {
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)) !important;
            }
        }
        
        @media (max-width: 480px) {
            .magazine-3d-reader {
                padding: 20px 10px !important;
            }
            
            .magazine-frame {
                padding: 20px !important;
            }
            
            .page-3d-inner {
                padding: 30px !important;
            }
            
            .toc-grid-3d {
                grid-template-columns: 1fr !important;
            }
            
            .footer-actions {
                flex-direction: column !important;
                gap: 10px !important;
            }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
}

// دالات مساعدة للتوافق مع الكود الموجود في HTML
function showTalentDetail(category, name, achievement) {
    const modal = document.getElementById('detailModal');
    const title = document.getElementById('modalTitle');
    const subtitle = document.getElementById('modalSubtitle');
    const body = document.getElementById('modalBody');
    
    const talentData = {
        'تجويد': {
            title: 'موهبة التجويد',
            icon: 'fas fa-book-quran',
            description: 'التجويد فن إتقان تلاوة القرآن الكريم، يحتاج إلى صبر وممارسة، واستماع للقراء المتقنين.',
            tips: [
                'الاستماع اليومي للقرآن',
                'التكرار والممارسة المستمرة',
                'مراجعة أحكام التجويد',
                'التسجيل والاستماع للنفس'
            ]
        },
        'إلقاء': {
            title: 'فن الإلقاء',
            icon: 'fas fa-microphone-alt',
            description: 'الإلقاء يجمع بين الصوت الواضح والإحساس العميق، مع القدرة على التعبير والتأثير.',
            tips: [
                'التدريب على التنفس الصحيح',
                'قراءة النصوص بصوت عال',
                'الاستماع للخطباء المتميزين',
                'التسجيل وتصحيح الأخطاء'
            ]
        },
        'تصوير': {
            title: 'فن التصوير',
            icon: 'fas fa-camera',
            description: 'التصوير هو رؤية الجمال في التفاصيل الصغيرة، وتحويل اللحظات العادية إلى ذكريات خالدة.',
            tips: [
                'الاهتمام بتكوين الصورة',
                'استخدام الإضاءة الطبيعية',
                'التقاط اللحظات الصادقة',
                'التجريب بالزوايا المختلفة'
            ]
        },
        'برمجة': {
            title: 'فن البرمجة',
            icon: 'fas fa-code',
            description: 'البرمجة هي لغة العصر، تمكنك من تحويل الأفكار إلى تطبيقات وحلول رقمية مبتكرة.',
            tips: [
                'تعلم الأساسيات جيداً',
                'الممارسة اليومية',
                'مشاهدة المشاريع الناجحة',
                'المشاركة في المسابقات'
            ]
        },
        'رسم': {
            title: 'فن الرسم',
            icon: 'fas fa-palette',
            description: 'الرسم هو التحدث بلغة الألوان والأشكال، والتعبير عن المشاعر والأفكار بطرق بصرية.',
            tips: [
                'الرسم اليومي ولو لخطوط بسيطة',
                'تعلم أساسيات الظل والنور',
                'التجريب بالألوان والمواد',
                'مشاهدة الأعمال الفنية'
            ]
        },
        'خط': {
            title: 'فن الخط العربي',
            icon: 'fas fa-pen-nib',
            description: 'الخط العربي هو موسيقى العين، يجمع بين جمال الحرف ودقة التشكيل وروعة التنسيق.',
            tips: [
                'التدريب على الحروف الأساسية',
                'استخدام الأدوات المناسبة',
                'الصبر والمثابرة',
                'دراسة أعمال الخطاطين'
            ]
        },
        'يدوية': {
            title: 'فن الأعمال اليدوية',
            icon: 'fas fa-hands',
            description: 'الأعمال اليدوية تحول المواد البسيطة إلى تحف فنية، وتنمّي الإبداع والمهارات الحركية.',
            tips: [
                'البدء بالمشاريع البسيطة',
                'استخدام المواد المتاحة',
                'التعلم من الفيديوهات التعليمية',
                'المشاركة في المعارض'
            ]
        }
    };
    
    const data = talentData[category] || {
        title: 'موهبة متميزة',
        icon: 'fas fa-star',
        description: 'موهبة رائعة تستحق التقدير والرعاية.',
        tips: ['الممارسة المستمرة', 'التعلم من التجارب', 'طلب النصائح من المختصين']
    };
    
    title.textContent = `${data.title} - ${name}`;
    subtitle.textContent = achievement;
    
    body.innerHTML = `
        <div class="talent-modal-content">
            <div class="talent-modal-icon">
                <i class="${data.icon}"></i>
            </div>
            <div class="talent-modal-description">
                <p>${data.description}</p>
            </div>
            <div class="talent-modal-tips">
                <h4><i class="fas fa-lightbulb"></i> نصائح للتطوير:</h4>
                <ul>
                    ${data.tips.map(tip => `<li><i class="fas fa-check"></i> ${tip}</li>`).join('')}
                </ul>
            </div>
            <div class="talent-modal-quote">
                <p>"الموهبة تحتاج إلى رعاية كي تزهر، وإلى صبر كي تثمر"</p>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('show'), 10);
}

function closeDetailModal() {
    const modal = document.getElementById('detailModal');
    modal.classList.remove('show');
    setTimeout(() => modal.style.display = 'none', 300);
}

function shareMagazine() {
    if (navigator.share) {
        navigator.share({
            title: 'مجلة موهوبنا - العدد الأول',
            text: 'اكتشف إبداعات طلابنا في مجلة موهوبنا التفاعلية',
            url: window.location.href
        })
        .then(() => magazine.showNotification('تمت المشاركة بنجاح! 🌟'))
        .catch(() => magazine.showNotification('تم إلغاء المشاركة'));
    } else {
        const shareUrl = window.location.href;
        navigator.clipboard.writeText(shareUrl)
            .then(() => magazine.showNotification('تم نسخ الرابط! 📋'))
            .catch(() => {
                prompt('انسخ الرابط التالي:', shareUrl);
                magazine.showNotification('تم نسخ الرابط! 📋');
            });
    }
}

function trackDownload(type) {
    magazine.showNotification(`جاري تحميل ${type === 'pdf' ? 'ملف PDF' : 'الملف'}... ⏳`);
    setTimeout(() => {
        magazine.showNotification('تم بدء التحميل بنجاح! 📥');
    }, 1000);
    
    console.log(`Download tracked: ${type}`);
}

function resetSettings() {
    document.getElementById('flipSound').checked = true;
    document.getElementById('animations').checked = true;
    document.getElementById('darkMode').checked = false;
    document.getElementById('readingMode').checked = false;
    magazine.showNotification('تم إعادة تعيين الإعدادات ⚙️');
}

// دالة بديلة لعرض الإشعارات
if (!window.magazine) {
    window.magazine = {
        showNotification: function(message) {
            console.log('Notification:', message);
            alert(message);
        }
    };
}