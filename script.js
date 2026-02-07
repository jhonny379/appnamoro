document.addEventListener('DOMContentLoaded', () => {
    // Splash Screen
    setTimeout(() => {
        const splash = document.getElementById('screen-splash');
        if(splash) {
            splash.style.transition = 'opacity 0.5s ease';
            splash.style.opacity = '0';
            setTimeout(() => {
                splash.style.display = 'none';
                navigateTo('screen-welcome');
            }, 500);
        }
    }, 2000);

    // State Management
    const state = {
        userData: {
            name: '',
            email: '',
            age: '',
            location: '',
            height: '',
            gender: '',
            lookingFor: '',
            bio: '',
            photos: []
        },
        currentStep: 1,
        totalSteps: 8
    };

    // DOM Elements
    const screens = document.querySelectorAll('.screen');
    const progressBar = document.getElementById('reg-progress');
    
    // Navigation Helper
    function navigateTo(screenId) {
        screens.forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    }

    // --- Welcome Screen ---
    const btnStartRegister = document.getElementById('btn-start-register');
    if(btnStartRegister) {
        btnStartRegister.addEventListener('click', () => {
            navigateTo('screen-register');
            updateProgressBar(1);
        });
    }

    const btnGoLogin = document.getElementById('btn-go-login');
    if(btnGoLogin) {
        btnGoLogin.addEventListener('click', () => {
            navigateTo('screen-login');
        });
    }

    // --- Registration Logic ---
    function updateProgressBar(step) {
        const percentage = (step / state.totalSteps) * 100;
        if(progressBar) progressBar.style.width = `${percentage}%`;
    }

    // Helper: Vibrate
    function vibrate(ms = 50) {
        if(navigator.vibrate) navigator.vibrate(ms);
    }

    // Step Navigation
    // Generic Next Button
    document.querySelectorAll('.next-step').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const nextStepId = parseFloat(e.target.getAttribute('data-next'));
            const currentStepEl = e.target.closest('.register-step');
            
            if (validateStep(state.currentStep)) {
                goToStep(currentStepEl, nextStepId);
            } else {
                vibrate(200);
            }
        });
    });

    // Skip Button Logic
    document.querySelectorAll('.skip-step').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const nextStepId = parseFloat(e.target.getAttribute('data-next'));
            const currentStepEl = e.target.closest('.register-step');
            
            // Skip validation, just go
            goToStep(currentStepEl, nextStepId);
        });
    });

    function goToStep(currentEl, nextStepId) {
        // Animate exit
        currentEl.classList.add('exit');
        
        setTimeout(() => {
            currentEl.classList.remove('active', 'exit');
            
            const nextEl = document.getElementById(`register-step-${nextStepId}`);
            if(nextEl) {
                nextEl.classList.add('active');
                state.currentStep = nextStepId;
                updateProgressBar(nextStepId);
            }
        }, 250);
    }

    const btnBackRegister = document.getElementById('btn-back-register');
    if(btnBackRegister) {
        btnBackRegister.addEventListener('click', () => {
            if (state.currentStep > 1) {
                const currentEl = document.getElementById(`register-step-${state.currentStep}`);
                const prevStepId = state.currentStep - 1;
                const prevEl = document.getElementById(`register-step-${prevStepId}`);

                if(prevEl) {
                    currentEl.classList.remove('active');
                    prevEl.classList.add('active');
                    state.currentStep = prevStepId;
                    updateProgressBar(prevStepId);
                }
            } else {
                navigateTo('screen-welcome');
            }
        });
    }

    // Validation
    function validateStep(step) {
        let isValid = true;
        
        // Helper to show/hide error on input
        const setInputError = (id, hasError) => {
            const el = document.getElementById(id);
            if(hasError) {
                el.parentElement.classList.add('error-field');
                el.focus();
            } else {
                el.parentElement.classList.remove('error-field');
            }
        };

        switch(step) {
            case 1: // Name
                const nameInput = document.getElementById('reg-name');
                const name = nameInput.value.trim();
                if (name.length < 2) {
                    setInputError('reg-name', true);
                    showError('Por favor, digite seu nome.');
                    isValid = false;
                } else {
                    setInputError('reg-name', false);
                    state.userData.name = name;
                }
                break;
            case 2: // Email
                const emailInput = document.getElementById('reg-email');
                const email = emailInput.value.trim();
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!email || !emailRegex.test(email)) {
                    setInputError('reg-email', true);
                    showError('Digite um email válido.');
                    isValid = false;
                } else {
                    setInputError('reg-email', false);
                    state.userData.email = email;
                }
                break;
            case 3: // Age
                const ageInput = document.getElementById('reg-age');
                const age = parseInt(ageInput.value);
                if (!age || age < 18) {
                    setInputError('reg-age', true);
                    showError('Você precisa ser maior de 18 anos.');
                    isValid = false;
                } else {
                    setInputError('reg-age', false);
                    state.userData.age = age;
                }
                break;
            case 4: // Location & Height (Optional but validated if filled)
                const locInput = document.getElementById('reg-location');
                const heightInput = document.getElementById('reg-height');
                const loc = locInput.value.trim();
                const height = heightInput.value ? parseInt(heightInput.value) : null;

                // Optional: Only validate if user typed something
                if (loc.length > 0 && loc.length < 3) {
                    setInputError('reg-location', true);
                    showError('Informe uma cidade válida.');
                    isValid = false;
                } else {
                    setInputError('reg-location', false);
                    state.userData.location = loc;
                }

                if (height && (height < 100 || height > 250)) {
                    setInputError('reg-height', true);
                    if(isValid) showError('Informe uma altura válida.');
                    isValid = false;
                } else {
                    setInputError('reg-height', false);
                    state.userData.height = height;
                }
                break;
            case 5: // Gender
                if (!state.userData.gender) {
                    showError('Selecione uma opção.');
                    isValid = false;
                }
                break;
            case 6: // Looking For
                if (!state.userData.lookingFor) {
                    showError('Selecione uma opção.');
                    isValid = false;
                }
                break;
            case 7: // Bio (Optional)
                const bioInput = document.getElementById('reg-bio');
                const bio = bioInput.value.trim();
                
                // Only validate if not empty
                if (bio.length > 0 && bio.length < 10) {
                    setInputError('reg-bio', true);
                    showError('Escreva um pouco mais sobre você.');
                    isValid = false;
                } else {
                    setInputError('reg-bio', false);
                    state.userData.bio = bio;
                }
                break;
        }
        return isValid;
    }

    function showToast(msg, type = 'error') {
        // Remove existing toasts
        const existing = document.querySelectorAll('.error-toast, .success-toast');
        existing.forEach(e => e.remove());

        const toast = document.createElement('div');
        toast.className = type === 'success' ? 'success-toast' : 'error-toast';
        
        if (type === 'success') {
             toast.innerHTML = `<span class="material-icons-round">check_circle</span> ${msg}`;
        } else {
             toast.innerText = msg;
        }
        
        document.getElementById('app').appendChild(toast);
        
        setTimeout(() => toast.remove(), 3000);
    }

    function showError(msg) {
        showToast(msg, 'error');
    }

    // Selection Logic (Gender & Looking For)
    function setupSelection(containerId, stateKey, nextBtnStep) {
        const container = document.getElementById(containerId);
        if(!container) return;
        
        const options = container.querySelectorAll('.selection-card, .list-option');
        options.forEach(opt => {
            opt.addEventListener('click', () => {
                vibrate(40);
                // Clear selected
                options.forEach(o => o.classList.remove('selected'));
                // Select this
                opt.classList.add('selected');
                // Update state
                state.userData[stateKey] = opt.getAttribute('data-value');
                
                // Enable button in the correct step
                // Since nextBtnStep is now dynamic based on our new IDs
                const currentStepDiv = container.closest('.register-step');
                if(currentStepDiv) {
                    const btn = currentStepDiv.querySelector('.next-step');
                    if(btn) btn.removeAttribute('disabled');
                }
            });
        });
    }

    setupSelection('gender-selection', 'gender', 6);
    setupSelection('looking-for-selection', 'lookingFor', 7);

    // Photo Upload
    const photoInput = document.getElementById('reg-photo-1');
    const photoSlot = document.getElementById('photo-slot-1');
    const previewImg = photoSlot ? photoSlot.querySelector('.preview-img') : null;
    const emptyState = photoSlot ? photoSlot.querySelector('.empty-state') : null;
    const editOverlay = photoSlot ? photoSlot.querySelector('.edit-overlay') : null;
    const btnFinish = document.getElementById('btn-finish-register');

    if(photoSlot && photoInput) {
        photoSlot.addEventListener('click', () => {
            vibrate(40);
            photoInput.click();
        });
        
        photoInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    state.userData.photos[0] = e.target.result;
                    if(previewImg) {
                        previewImg.src = e.target.result;
                        previewImg.style.display = 'block';
                    }
                    if(emptyState) emptyState.style.display = 'none';
                    if(editOverlay) editOverlay.style.display = 'flex';
                    if(btnFinish) btnFinish.removeAttribute('disabled');
                    
                    // Show subtle success message
                    showToast('Foto adicionada!', 'success');
                }
                reader.readAsDataURL(file);
            }
        });
    }

    if(btnFinish) {
        btnFinish.addEventListener('click', () => {
            if(!state.userData.photos || state.userData.photos.length === 0) {
                showError('Adicione pelo menos uma foto.');
                return;
            }

            // Save
            const users = JSON.parse(localStorage.getItem('lovematch_users') || '[]');
            users.push(state.userData);
            localStorage.setItem('lovematch_users', JSON.stringify(users));

            // Success feedback
            showToast('Conta criada!', 'success');

            setTimeout(() => {
                // Redirect to infinite loading screen immediately
                startLoadingProcess(state.userData);
            }, 1500);
        });
    }

    // --- Login ---
    const btnDoLogin = document.getElementById('btn-do-login');
    const btnBackLogin = document.getElementById('btn-back-login');

    if(btnBackLogin) {
        btnBackLogin.addEventListener('click', () => navigateTo('screen-welcome'));
    }

    if(btnDoLogin) {
        btnDoLogin.addEventListener('click', () => {
            const loginInput = document.getElementById('login-name');
            const loginName = loginInput.value.trim();
            
            if (!loginName) {
                loginInput.parentElement.classList.add('error-field');
                showError('Digite seu nome.');
                return;
            }
            loginInput.parentElement.classList.remove('error-field');

            const users = JSON.parse(localStorage.getItem('lovematch_users') || '[]');
            const userFound = users.find(u => u.name.toLowerCase() === loginName.toLowerCase());

            if (userFound) {
                startLoadingProcess(userFound);
            } else {
                showError('Usuário não encontrado.');
            }
        });
    }

    // --- Loading Process ---
    function startLoadingProcess(user) {
        navigateTo('screen-loading');
        
        // Save session
        localStorage.setItem('lovematch_current_user', JSON.stringify(user));

        const loaderImg = document.getElementById('loader-user-img');
        if(loaderImg) {
            loaderImg.src = (user.photos && user.photos[0]) ? user.photos[0] : 'incone.jpg';
        }

        const timerDisplay = document.getElementById('loading-timer');
        const statusText = document.querySelector('.loading-status');
        
        if(timerDisplay) {
             const badge = timerDisplay.closest('.timer-badge');
             if(badge) badge.style.display = 'none';
        }

        const messages = [
            "Conectando ao servidor seguro...",
            "Autenticando credenciais...",
            "Sincronizando perfil...",
            "Analisando compatibilidade...",
            "Buscando pessoas próximas...",
            "Filtrando interesses em comum...",
            "Otimizando resultados...",
            "Verificando autenticidade...",
            "Aguardando resposta do servidor...",
            "Atualizando feed de matches...",
            "Carregando fotos em alta resolução...",
            "Quase lá..."
        ];

        let msgIndex = 0;

        // Initial message
        if(statusText) statusText.innerText = messages[0];

        // Update message loop
        setInterval(() => {
            if(statusText) {
                // Fade out
                statusText.style.opacity = '0';
                statusText.style.transition = 'opacity 0.3s ease';
                
                setTimeout(() => {
                    // Change text
                    msgIndex = (msgIndex + 1) % messages.length;
                    statusText.innerText = messages[msgIndex];
                    
                    // Fade in
                    statusText.style.opacity = '1';
                }, 300);
            }
        }, 3500);
    }
});