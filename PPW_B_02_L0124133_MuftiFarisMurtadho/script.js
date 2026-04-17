/**
 * =============================================
 *  MUFTI FARIS MURTADHO — PORTFOLIO SCRIPT
 *  jQuery-powered interactivity
 * =============================================
 */

$(document).ready(function () {

    /* =========================================
       1. LOADING ANIMATION
       - Hides loader setelah halaman siap
       ========================================= */
    setTimeout(function () {
        $('#loader').addClass('hidden');
    }, 1500);


    /* =========================================
       2. NAVBAR — Scrolled state & Active link
       - Tambahkan class .scrolled saat scroll > 50px
       - Highlight nav link sesuai section aktif
       ========================================= */
    $(window).on('scroll.navbar', function () {
        var scrollY = $(this).scrollTop();

        // Toggle scrolled class
        if (scrollY > 50) {
            $('#navbar').addClass('scrolled');
        } else {
            $('#navbar').removeClass('scrolled');
        }

        // Active nav link detection
        $('section[id]').each(function () {
            var sectionTop    = $(this).offset().top - 100;
            var sectionBottom = sectionTop + $(this).outerHeight();
            var sectionId     = $(this).attr('id');

            if (scrollY >= sectionTop && scrollY < sectionBottom) {
                $('.nav-link').removeClass('active');
                $('.nav-link[href="#' + sectionId + '"]').addClass('active');
            }
        });
    });


    /* =========================================
       3. SMOOTH SCROLLING — Navigasi
       - Semua link internal menggunakan animasi smooth
       ========================================= */
    $(document).on('click', 'a[href^="#"]', function (e) {
        var target = $($(this).attr('href'));
        if (target.length) {
            e.preventDefault();
            var offset = target.offset().top - 64; // 64px = navbar height
            $('html, body').animate({ scrollTop: offset }, 700, 'swing');
            // Tutup mobile menu jika terbuka
            $('#mobile-menu').removeClass('open');
            $('#hamburger').removeClass('open');
        }
    });


    /* =========================================
       4. MOBILE HAMBURGER MENU
       - Toggle mobile navigation
       ========================================= */
    $('#hamburger').on('click', function () {
        $(this).toggleClass('open');
        $('#mobile-menu').toggleClass('open');
    });


    /* =========================================
       5. DARK / LIGHT MODE TOGGLE
       - Ganti atribut data-theme pada <html>
       - Simpan preferensi di localStorage
       ========================================= */
    // Load saved theme
    var savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    $('html').attr('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    $('#theme-toggle').on('click', function () {
        var current = $('html').attr('data-theme');
        var next    = current === 'dark' ? 'light' : 'dark';
        $('html').attr('data-theme', next);
        localStorage.setItem('portfolio-theme', next);
        updateThemeIcon(next);
    });

    function updateThemeIcon(theme) {
        if (theme === 'dark') {
            $('#theme-icon').removeClass('fa-sun').addClass('fa-moon');
        } else {
            $('#theme-icon').removeClass('fa-moon').addClass('fa-sun');
        }
    }


    /* =========================================
       6. SCROLL REVEAL — Animasi saat scroll
       - Elemen dengan class .reveal menjadi visible
       - Support custom delay via data-delay
       ========================================= */
    function revealOnScroll() {
        var windowBottom = $(window).scrollTop() + $(window).height();

        $('.reveal:not(.visible)').each(function () {
            var elemTop = $(this).offset().top + 60;
            if (windowBottom >= elemTop) {
                var delay = parseInt($(this).data('delay')) || 0;
                var $el   = $(this);
                setTimeout(function () {
                    $el.addClass('visible');
                    // Trigger skill bar animation when skills section is visible
                    if ($el.hasClass('skill-card') || $el.closest('#skills').length) {
                        animateSkillBars();
                    }
                    // Trigger counter animation when about stats are visible
                    if ($el.hasClass('about-stats')) {
                        animateCounters();
                    }
                }, delay);
            }
        });
    }

    $(window).on('scroll.reveal', revealOnScroll);
    revealOnScroll(); // Run on page load


    /* =========================================
       7. SKILL BARS — Animated progress bars
       - Mengisi lebar skill-fill saat terlihat
       ========================================= */
    var skillsAnimated = false;

    function animateSkillBars() {
        if (skillsAnimated) return;
        skillsAnimated = true;
        $('.skill-fill').each(function () {
            var targetWidth = $(this).data('width') + '%';
            $(this).css('width', targetWidth);
        });
    }

    // Check if skills section already in view on load
    $(window).on('scroll.skills', function () {
        if (!skillsAnimated) {
            var sectionTop  = $('#skills').offset().top;
            var windowBottom = $(window).scrollTop() + $(window).height();
            if (windowBottom > sectionTop + 100) {
                animateSkillBars();
            }
        }
    });


    /* =========================================
       8. COUNTER ANIMATION — Stat numbers
       - Angka dari 0 ke target secara animatif
       ========================================= */
    var countersAnimated = false;

    function animateCounters() {
        if (countersAnimated) return;
        countersAnimated = true;
        $('.stat-num').each(function () {
            var $el    = $(this);
            var target = parseInt($el.data('target'));
            var start  = 0;
            var duration = 1800;
            var step   = Math.ceil(duration / target);

            var timer = setInterval(function () {
                start += Math.ceil(target / 60);
                if (start >= target) {
                    start = target;
                    clearInterval(timer);
                }
                $el.text(start);
            }, step);
        });
    }

    $(window).on('scroll.counters', function () {
        if (!countersAnimated) {
            var sectionTop   = $('#tentang').offset().top;
            var windowBottom = $(window).scrollTop() + $(window).height();
            if (windowBottom > sectionTop + 200) {
                animateCounters();
            }
        }
    });


    /* =========================================
       9. GALLERY FILTER — Filter kategori
       - Tampilkan/sembunyikan item berdasarkan kategori
       ========================================= */
    $('.filter-btn').on('click', function () {
        var filter = $(this).data('filter');

        // Update button state
        $('.filter-btn').removeClass('active');
        $(this).addClass('active');

        // Filter items with animation
        if (filter === 'all') {
            $('.gallery-item').fadeIn(350);
        } else {
            $('.gallery-item').each(function () {
                if ($(this).data('category') === filter) {
                    $(this).fadeIn(350);
                } else {
                    $(this).fadeOut(200);
                }
            });
        }
    });


    /* =========================================
       10. LIGHTBOX — Klik gambar galeri
       - Tampilkan gambar dalam overlay fullscreen
       - Navigasi prev / next antar gambar
       ========================================= */
    var lightboxImages = [];
    var currentIndex   = 0;

    // Collect all gallery images
    function buildImageList() {
        lightboxImages = [];
        $('.gallery-item:visible img').each(function () {
            lightboxImages.push($(this).attr('src'));
        });
    }

    // Open lightbox
    $('.gallery-grid').on('click', '.gallery-item', function () {
        buildImageList();
        var src = $(this).find('img').attr('src');
        currentIndex = lightboxImages.indexOf(src);
        showLightbox(currentIndex);
    });

    function showLightbox(index) {
        if (index < 0 || index >= lightboxImages.length) return;
        currentIndex = index;
        $('#lightbox-img').attr('src', lightboxImages[index]);
        $('#lightbox').addClass('active');
        $('body').css('overflow', 'hidden');
    }

    function closeLightbox() {
        $('#lightbox').removeClass('active');
        $('body').css('overflow', '');
    }

    $('#lightbox-close, .lightbox-overlay').on('click', closeLightbox);

    $('#lightbox-prev').on('click', function (e) {
        e.stopPropagation();
        var prev = (currentIndex - 1 + lightboxImages.length) % lightboxImages.length;
        showLightbox(prev);
    });

    $('#lightbox-next').on('click', function (e) {
        e.stopPropagation();
        var next = (currentIndex + 1) % lightboxImages.length;
        showLightbox(next);
    });

    // Keyboard navigation for lightbox
    $(document).on('keydown', function (e) {
        if (!$('#lightbox').hasClass('active')) return;
        if (e.key === 'Escape')      closeLightbox();
        if (e.key === 'ArrowLeft')  $('#lightbox-prev').trigger('click');
        if (e.key === 'ArrowRight') $('#lightbox-next').trigger('click');
    });


    /* =========================================
       11. CONTACT FORM — Validasi jQuery
       - Validasi field sebelum submit
       - Tampilkan pesan sukses
       ========================================= */
    $('#contact-form').on('submit', function (e) {
        e.preventDefault();

        var isValid = true;

        // Reset errors
        $('.form-error').text('');
        $('input, textarea').removeClass('error');

        // Validate Name
        var name = $('#name').val().trim();
        if (!name) {
            showError('name', 'Nama tidak boleh kosong.');
            isValid = false;
        } else if (name.length < 3) {
            showError('name', 'Nama minimal 3 karakter.');
            isValid = false;
        }

        // Validate Email
        var email = $('#email').val().trim();
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            showError('email', 'Email tidak boleh kosong.');
            isValid = false;
        } else if (!emailRegex.test(email)) {
            showError('email', 'Format email tidak valid.');
            isValid = false;
        }

        // Validate Message
        var message = $('#message').val().trim();
        if (!message) {
            showError('message', 'Pesan tidak boleh kosong.');
            isValid = false;
        } else if (message.length < 10) {
            showError('message', 'Pesan minimal 10 karakter.');
            isValid = false;
        }

        // If valid — simulate send
        if (isValid) {
            var $btn = $('#submit-btn');
            $btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Mengirim...');

            setTimeout(function () {
                $btn.prop('disabled', false).html('<span class="btn-text">Kirim Pesan</span> <i class="fas fa-paper-plane"></i>');
                $('#contact-form')[0].reset();
                $('#form-success').fadeIn(400);
                setTimeout(function () {
                    $('#form-success').fadeOut(400);
                }, 4000);
            }, 1800);
        }
    });

    // Helper: show error message
    function showError(fieldId, msg) {
        $('#' + fieldId).addClass('error');
        $('#' + fieldId + '-error').text(msg);
    }

    // Clear error on input
    $('input, textarea').on('input', function () {
        $(this).removeClass('error');
        $('#' + $(this).attr('id') + '-error').text('');
    });


    /* =========================================
       12. SCROLL TO TOP BUTTON
       - Tampil saat scroll > 400px
       - Klik untuk kembali ke atas
       ========================================= */
    $(window).on('scroll.scrolltop', function () {
        if ($(this).scrollTop() > 400) {
            $('#scroll-top').addClass('visible');
        } else {
            $('#scroll-top').removeClass('visible');
        }
    });

    $('#scroll-top').on('click', function () {
        $('html, body').animate({ scrollTop: 0 }, 600, 'swing');
    });


    /* =========================================
       13. BUTTON MICRO-INTERACTION
       - Ripple effect saat klik tombol .btn
       ========================================= */
    $(document).on('click', '.btn', function (e) {
        var $btn  = $(this);
        var offset = $btn.offset();
        var x = e.pageX - offset.left;
        var y = e.pageY - offset.top;

        var $ripple = $('<span class="ripple"></span>').css({
            left: x,
            top: y,
        }).appendTo($btn);

        setTimeout(function () { $ripple.remove(); }, 600);
    });

    // Add ripple CSS dynamically
    $('<style>')
        .prop('type', 'text/css')
        .html(
            '.btn { overflow: hidden; position: relative; }' +
            '.ripple {' +
            '  position: absolute;' +
            '  border-radius: 50%;' +
            '  width: 10px; height: 10px;' +
            '  background: rgba(255,255,255,0.35);' +
            '  transform: scale(0);' +
            '  animation: rippleAnim 0.55s linear;' +
            '  pointer-events: none;' +
            '  margin: -5px 0 0 -5px;' +
            '}' +
            '@keyframes rippleAnim {' +
            '  to { transform: scale(40); opacity: 0; }' +
            '}'
        )
        .appendTo('head');


    /* =========================================
       14. PROJECT CARD — Hover micro-animation
       - Tambahan tilt effect saat mouse move di atas card
       ========================================= */
    $('.project-card').on('mousemove', function (e) {
        var $card  = $(this);
        var offset = $card.offset();
        var cx     = offset.left + $card.width()  / 2;
        var cy     = offset.top  + $card.height() / 2;
        var dx     = (e.pageX - cx) / ($card.width()  / 2);
        var dy     = (e.pageY - cy) / ($card.height() / 2);
        var tiltX  = (-dy * 5).toFixed(2);
        var tiltY  = ( dx * 5).toFixed(2);
        $card.css('transform', 'translateY(-6px) rotateX(' + tiltX + 'deg) rotateY(' + tiltY + 'deg)');
        $card.css('perspective', '1000px');
    }).on('mouseleave', function () {
        $(this).css('transform', 'translateY(0) rotateX(0) rotateY(0)');
    });

}); // END document.ready
