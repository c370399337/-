// 嘉峪关律师网站交互功能

document.addEventListener('DOMContentLoaded', function() {
    // 移动端菜单切换
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            menuToggle.innerHTML = navMenu.classList.contains('active')
                ? '<i class="fas fa-times"></i>'
                : '<i class="fas fa-bars"></i>';
        });
    }

    // 关闭移动端菜单当点击菜单项时
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                navMenu.classList.remove('active');
                menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
    });

    // 表单提交处理
    const consultationForm = document.getElementById('consultationForm');
    if (consultationForm) {
        consultationForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // 获取表单数据
            const formData = {
                name: document.getElementById('name').value,
                phone: document.getElementById('phone').value,
                consultType: document.getElementById('consultType').value,
                description: document.getElementById('description').value,
                appointmentTime: document.getElementById('appointmentTime').value
            };

            // 简单验证
            if (!formData.name || !formData.phone || !formData.consultType || !formData.description) {
                alert('请填写所有必填字段！');
                return;
            }

            // 手机号验证
            const phoneRegex = /^1[3-9]\d{9}$/;
            if (!phoneRegex.test(formData.phone)) {
                alert('请输入有效的手机号码！');
                return;
            }

            // 模拟表单提交
            const submitBtn = consultationForm.querySelector('.btn-submit');
            const originalText = submitBtn.textContent;

            submitBtn.textContent = '提交中...';
            submitBtn.disabled = true;

            // 模拟网络延迟
            setTimeout(() => {
                // 在实际应用中，这里应该是AJAX请求到服务器
                console.log('表单数据:', formData);

                // 显示成功消息
                alert('预约成功！我们将在1小时内通过电话联系您。');

                // 重置表单
                consultationForm.reset();

                // 恢复按钮状态
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 1500);
        });
    }

    // 初始化地图
    const mapElement = document.getElementById('map');
    if (mapElement) {
        // 使用Leaflet初始化地图
        // 注意：这里使用的是OpenStreetMap的免费瓦片，实际部署时可能需要申请自己的地图服务
        const jiayuguanCoords = [39.803, 98.286]; // 嘉峪关大致坐标

        const map = L.map('map').setView(jiayuguanCoords, 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
        }).addTo(map);

        // 添加标记
        L.marker(jiayuguanCoords)
            .addTo(map)
            .bindPopup('嘉峪关正义律师事务所<br>XX路XX大厦X层')
            .openPopup();

        // 更新地图容器显示
        mapElement.innerHTML = '';
        mapElement.style.height = '200px';
        mapElement.style.width = '100%';
    }

    // 平滑滚动到锚点
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');

            if (href === '#') return;

            e.preventDefault();
            const targetElement = document.querySelector(href);

            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 证书卡片悬停效果增强
    const certItems = document.querySelectorAll('.cert-item');
    certItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.05)';
        });

        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // 服务卡片动画
    const serviceCards = document.querySelectorAll('.service-card');
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    serviceCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(card);
    });

    // 动态更新版权年份
    const copyrightElement = document.querySelector('.footer-copyright p');
    if (copyrightElement && copyrightElement.textContent.includes('2026')) {
        const currentYear = new Date().getFullYear();
        copyrightElement.innerHTML = copyrightElement.innerHTML.replace('2026', currentYear);
    }

    // 在线咨询按钮点击统计（模拟）
    const consultButtons = document.querySelectorAll('.consult-btn, .btn-primary');
    consultButtons.forEach(button => {
        button.addEventListener('click', function() {
            console.log('咨询按钮点击:', this.textContent);
            // 在实际应用中，这里可以发送事件到分析工具如Google Analytics
        });
    });

    // 页面滚动时更新导航栏样式
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }
    });

    // 页面加载动画
    window.addEventListener('load', function() {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.5s ease';

        setTimeout(() => {
            document.body.style.opacity = '1';
        }, 100);
    });

    // 处理日期时间输入
    const appointmentTimeInput = document.getElementById('appointmentTime');
    if (appointmentTimeInput) {
        // 设置最小日期为明天
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const minDate = tomorrow.toISOString().split('T')[0];
        appointmentTimeInput.min = minDate + 'T09:00';

        // 设置最大日期为3个月后
        const maxDate = new Date();
        maxDate.setMonth(maxDate.getMonth() + 3);
        appointmentTimeInput.max = maxDate.toISOString().split('T')[0] + 'T18:00';
    }
});

// 添加键盘快捷键支持
document.addEventListener('keydown', function(e) {
    // Ctrl+1 跳转到首页
    if (e.ctrlKey && e.key === '1') {
        e.preventDefault();
        document.querySelector('a[href="#home"]').click();
    }

    // Ctrl+2 跳转到联系方式
    if (e.ctrlKey && e.key === '2') {
        e.preventDefault();
        document.querySelector('a[href="#contact"]').click();
    }

    // ESC 关闭移动端菜单
    if (e.key === 'Escape') {
        const navMenu = document.querySelector('.nav-menu');
        const menuToggle = document.querySelector('.menu-toggle');
        if (navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
    }
});

// 窗口大小调整时重置菜单
window.addEventListener('resize', function() {
    const navMenu = document.querySelector('.nav-menu');
    const menuToggle = document.querySelector('.menu-toggle');

    if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        if (menuToggle) {
            menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
    }
});