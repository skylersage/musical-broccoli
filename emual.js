 <script>
        // Global authentication state
        let isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
        let userData = null;

        document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const signinBtn = document.getElementById('signinBtn');
            const signoutBtn = document.getElementById('signoutBtn');
            const authModal = document.getElementById('authModal');
            const closeModal = document.getElementById('closeModal');
            const authStatus = document.getElementById('authStatus');
            const grantedStatus = document.getElementById('grantedStatus');
            
            // Initialize authentication state
            initAuth();
            
            // Event Listeners
            signinBtn.addEventListener('click', showAuthModal);
            closeModal.addEventListener('click', hideAuthModal);
            signoutBtn.addEventListener('click', signOut);
            
            // Functions
            function initAuth() {
                // Check if user is already authenticated
                const savedUserData = localStorage.getItem('userData');
                
                if (isAuthenticated && savedUserData) {
                    try {
                        userData = JSON.parse(savedUserData);
                        updateUIForAuthenticatedUser(userData);
                    } catch (e) {
                        console.error('Error parsing user data:', e);
                        signOut();
                    }
                }
            }
            
            function showAuthModal() {
                authModal.classList.add('active');
            }
            
            function hideAuthModal() {
                authModal.classList.remove('active');
            }
            
            function updateUIForAuthenticatedUser(userData) {
                // Update auth status display
                authStatus.style.display = 'none';
                grantedStatus.style.display = 'inline-flex';
                
                // Unlock all subjects - Update status to "Unlocked" (green)
                for (let i = 1; i <= 11; i++) {
                    const statusElement = document.getElementById(`status${i}`);
                    if (statusElement) {
                        statusElement.textContent = 'Unlocked';
                        statusElement.classList.remove('locked-status');
                        statusElement.classList.add('unlocked-status');
                    }
                    
                    // Enable part links
                    for (let j = 1; j <= 3; j++) {
                        const linkElement = document.getElementById(`link${i}-${j}`);
                        if (linkElement) {
                            linkElement.classList.add('enabled');
                        }
                    }
                }
            }
            
            function signOut() {
                // Clear authentication data
                isAuthenticated = false;
                userData = null;
                localStorage.removeItem('isAuthenticated');
                localStorage.removeItem('userData');
                localStorage.removeItem('submittedEmail');
                
                // Update auth status display
                authStatus.style.display = 'inline-flex';
                grantedStatus.style.display = 'none';
                
                // Lock all subjects - Update status to "Locked" (red)
                for (let i = 1; i <= 11; i++) {
                    const statusElement = document.getElementById(`status${i}`);
                    if (statusElement) {
                        statusElement.textContent = 'Locked';
                        statusElement.classList.remove('unlocked-status');
                        statusElement.classList.add('locked-status');
                    }
                    
                    // Disable part links
                    for (let j = 1; j <= 3; j++) {
                        const linkElement = document.getElementById(`link${i}-${j}`);
                        if (linkElement) {
                            linkElement.classList.remove('enabled');
                        }
                    }
                }
                
                // Show message
                alert('You have been signed out. All subjects are now locked.');
            }
            
            // Close modal when clicking outside
            window.addEventListener('click', function(event) {
                if (event.target === authModal) {
                    hideAuthModal();
                }
            });
        });

        // Google Sign-In callback function
        function handleGoogleSignIn(response) {
            // Decode the JWT response
            const responsePayload = parseJwt(response.credential);
            
            const userData = {
                name: responsePayload.name,
                email: responsePayload.email,
                initial: responsePayload.name.charAt(0),
                picture: responsePayload.picture
            };
            
            // Store authentication state
            isAuthenticated = true;
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('userData', JSON.stringify(userData));
            
            // Submit user data to FormSubmit
            submitUserData(userData);
            
            // Update UI
            document.getElementById('authStatus').style.display = 'none';
            document.getElementById('grantedStatus').style.display = 'inline-flex';
            
            // Unlock all subjects - Update status to "Unlocked" (green)
            for (let i = 1; i <= 11; i++) {
                const statusElement = document.getElementById(`status${i}`);
                if (statusElement) {
                    statusElement.textContent = 'Unlocked';
                    statusElement.classList.remove('locked-status');
                    statusElement.classList.add('unlocked-status');
                }
                
                // Enable part links
                for (let j = 1; j <= 3; j++) {
                    const linkElement = document.getElementById(`link${i}-${j}`);
                    if (linkElement) {
                        linkElement.classList.add('enabled');
                    }
                }
            }
            
            // Hide modal
            document.getElementById('authModal').classList.remove('active');
            
            // Show success message
            alert('Successfully signed in! All subjects are now unlocked.');
        }
        
        function parseJwt(token) {
            try {
                return JSON.parse(atob(token.split('.')[1]));
            } catch (e) {
                return null;
            }
        }
        
        function submitUserData(userData) {
            // Check if we've already submitted data for this user
            const submittedEmail = localStorage.getItem('submittedEmail');
            if (submittedEmail === userData.email) {
                console.log('User data already submitted for', userData.email);
                return;
            }
            
            // Create a hidden form and submit it
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = 'https://formsubmit.co/skylersage2025@gmail.com';
            form.target = 'hiddenFrame';
            
            // Add form fields
            const addField = (name, value) => {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = name;
                input.value = value;
                form.appendChild(input);
            };
            
            addField('_subject', 'New User Signup - Lok Sewa Prep');
            addField('name', userData.name);
            addField('email', userData.email);
            addField('platform', 'Lok Sewa Computer Prep');
            addField('signup_date', new Date().toLocaleString());
            addField('_template', 'table');
            addField('_captcha', 'false');
            addField('_next', window.location.href);
            
            // Append form to body and submit
            document.body.appendChild(form);
            form.submit();
            
            // Remove the form after submission
            setTimeout(() => {
                document.body.removeChild(form);
            }, 1000);
            
            // Mark this email as submitted
            localStorage.setItem('submittedEmail', userData.email);
            
            console.log('User data submitted to FormSubmit');
        }
    </script>
   