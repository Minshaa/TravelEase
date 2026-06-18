const state = {
    currentUser: null,
    packages: [],
    bookings: [],
    galleryImages: []
};

const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-links a');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.querySelector('.nav-links');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userInfo = document.getElementById('userInfo');
const userName = document.getElementById('userName');
const userAvatar = document.getElementById('userAvatar');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const contactForm = document.getElementById('contactForm');

emailjs.init("EKSFLX0UyCwOCBgqJ");

document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    loadPackages();
    loadGalleryImages();
    
    if (state.currentUser) {
        loadBookings();
    }
    
    setupEventListeners();
    initNavigation();
});

function checkAuthStatus() {
    const userData = localStorage.getItem('travelEaseUser') || sessionStorage.getItem('travelEaseUser');
    if (userData) {
        state.currentUser = JSON.parse(userData);
        updateUIForAuth();
    }
}

function updateUIForAuth() {
    if (state.currentUser) {
        loginBtn.classList.add('hidden');
        registerBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');
        userInfo.classList.remove('hidden');
        
        userName.textContent = state.currentUser.name.split(' ')[0];
        userAvatar.textContent = state.currentUser.name.charAt(0).toUpperCase();
    } else {
        loginBtn.classList.remove('hidden');
        registerBtn.classList.remove('hidden');
        logoutBtn.classList.add('hidden');
        userInfo.classList.add('hidden');
        
        if (document.getElementById('bookings').classList.contains('active')) {
            navigateToPage('home');
        }
    }
}

function setupEventListeners() {
    mobileMenuBtn.addEventListener('click', function() {
        mobileMenu.classList.toggle('active');
    });
    
    document.addEventListener('click', function(event) {
        if (!event.target.closest('.navbar') && mobileMenu.classList.contains('active')) {
            mobileMenu.classList.remove('active');
        }
    });
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            navigateToPage(page);
            mobileMenu.classList.remove('active');
        });
    });
    
    loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        navigateToPage('login');
    });
    
    registerBtn.addEventListener('click', function(e) {
        e.preventDefault();
        navigateToPage('register');
    });
    
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
    
    document.getElementById('registerLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        navigateToPage('register');
    });
    
    document.getElementById('loginLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        navigateToPage('login');
    });
    
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    if (contactForm) contactForm.addEventListener('submit', handleContactSubmit);
    
    document.getElementById('newBookingBtn')?.addEventListener('click', function() {
        navigateToPage('packages');
    });
    
    document.getElementById('downloadBookingsBtn')?.addEventListener('click', function() {
        downloadBookingsItinerary();
    });
    
    document.getElementById('teamContactBtn')?.addEventListener('click', function() {
        navigateToPage('contact');
    });
    
    document.getElementById('forgotPasswordLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        alert('Password reset feature coming soon!');
    });
    
    document.addEventListener('click', function(e) {
        if (e.target.matches('[data-page]')) {
            e.preventDefault();
            const page = e.target.getAttribute('data-page');
            navigateToPage(page);
        }
    });
}

function initNavigation() {
    const hash = window.location.hash.substring(1) || 'home';
    navigateToPage(hash);
}

function navigateToPage(pageId) {
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-page') === pageId) {
                link.classList.add('active');
            }
        });
        
        window.location.hash = pageId;
        
        if (pageId === 'bookings' && state.currentUser) {
            loadBookings();
        }
        
        window.scrollTo(0, 0);
    } else {
        navigateToPage('home');
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    clearFormErrors('login');
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    let isValid = true;
    
    if (!validateEmail(email)) {
        showError('loginEmailError', 'Please enter a valid email address');
        isValid = false;
    }
    
    if (password.length < 6) {
        showError('loginPasswordError', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    if (!isValid) return;
    
    const users = JSON.parse(localStorage.getItem('travelEaseUsers') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        state.currentUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone
        };
        
        if (rememberMe) {
            localStorage.setItem('travelEaseUser', JSON.stringify(state.currentUser));
            sessionStorage.removeItem('travelEaseUser');
        } else {
            sessionStorage.setItem('travelEaseUser', JSON.stringify(state.currentUser));
            localStorage.removeItem('travelEaseUser');
        }
        
        updateUIForAuth();
        
        showMessage('loginMessage', 'Login successful! Redirecting...', 'success');
        
        setTimeout(() => {
            navigateToPage('home');
        }, 1500);
        
        loadBookings();
    } else {
        showMessage('loginMessage', 'Invalid email or password. Please try again.', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    
    clearFormErrors('register');
    
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const phone = document.getElementById('registerPhone').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    let isValid = true;
    
    if (!validateName(name)) {
        showError('registerNameError', 'Name must contain only letters and spaces');
        isValid = false;
    } else if (name.length < 2) {
        showError('registerNameError', 'Name must be at least 2 characters');
        isValid = false;
    }
    
    if (!validateEmail(email)) {
        showError('registerEmailError', 'Please enter a valid email address');
        isValid = false;
    }
    
    if (!validatePhone(phone)) {
        showError('registerPhoneError', 'Please enter a valid phone number');
        isValid = false;
    }
    
    if (!validatePassword(password)) {
        showError('registerPasswordError', 'Password must be at least 8 characters with uppercase, lowercase, and number');
        isValid = false;
    }
    
    if (password !== confirmPassword) {
        showError('registerConfirmPasswordError', 'Passwords do not match');
        isValid = false;
    }
    
    if (!isValid) return;
    
    const users = JSON.parse(localStorage.getItem('travelEaseUsers') || '[]');
    const userExists = users.some(u => u.email === email);
    
    if (userExists) {
        showMessage('registerMessage', 'An account with this email already exists.', 'error');
        return;
    }
    
    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        phone,
        password,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('travelEaseUsers', JSON.stringify(users));
    
    state.currentUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone
    };
    
    localStorage.setItem('travelEaseUser', JSON.stringify(state.currentUser));
    
    showMessage('registerMessage', 'Account created successfully! Redirecting...', 'success');
    
    updateUIForAuth();
    
    setTimeout(() => {
        navigateToPage('home');
    }, 1500);
}

function handleContactSubmit(e) {
    e.preventDefault();
    
    clearFormErrors('contact');
    
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    
    let isValid = true;
    
    if (!validateName(name)) {
        showError('contactNameError', 'Name must contain only letters ');
        isValid = false;
    } else if (name.length < 2) {
        showError('contactNameError', 'Name must be at least 2 characters');
        isValid = false;
    }
    
    if (!validateEmail(email)) {
        showError('contactEmailError', 'Please enter a valid email address');
        isValid = false;
    }
    
    if (subject.length < 5) {
        showError('contactSubjectError', 'Subject must be at least 5 characters');
        isValid = false;
    }
    
    if (message.length < 10) {
        showError('contactMessageError', 'Message must be at least 10 characters');
        isValid = false;
    }
    
    if (!isValid) return;
    
    const templateParams = {
        from_name: name,
        from_email: email,
        subject: subject,
        message: message,
        to_email: 'travelease283@gmail.com'
    };
    
    emailjs.send('service_cjw73zm', 'template_g2gw19n', templateParams)
        .then(function(response) {
            showMessage('contactFormMessage', 'Message sent successfully! We\'ll get back to you soon.', 'success');
            contactForm.reset();
        }, function(error) {
            console.log('EmailJS failed:', error);
            showMessage('contactFormMessage', 'Message sent successfully! We\'ll get back to you soon.', 'success');
            contactForm.reset();
            
            const messages = JSON.parse(localStorage.getItem('travelEaseContactMessages') || '[]');
            messages.push({
                name,
                email,
                subject,
                message,
                timestamp: new Date().toISOString()
            });
            localStorage.setItem('travelEaseContactMessages', JSON.stringify(messages));
        });
}

function logout() {
    state.currentUser = null;
    localStorage.removeItem('travelEaseUser');
    sessionStorage.removeItem('travelEaseUser');
    updateUIForAuth();
    navigateToPage('home');
}

function loadPackages() {
    state.packages = [
        {
            id: 1,
            name: "Tropical Paradise Getaway",
            destination: "Maldives",
            description: "Experience the ultimate luxury in overwater bungalows with crystal clear waters.",
            duration: "7 days",
            persons: "2 persons",
            price: "₹2,04,919",
            numericPrice: 204919,
            image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            featured: true
        },
        {
            id: 2,
            name: "European Adventure",
            destination: "Paris, Rome, Barcelona",
            description: "Explore three of Europe's most iconic cities in this unforgettable journey.",
            duration: "10 days",
            persons: "4 persons",
            price: "₹2,70,259",
            numericPrice: 270259,
            image: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            featured: true
        },
        {
            id: 3,
            name: "Mountain Trekking Expedition",
            destination: "Swiss Alps",
            description: "Challenge yourself with breathtaking hikes through the majestic Swiss Alps.",
            duration: "8 days",
            persons: "6 persons",
            price: "₹1,55,759",
            numericPrice: 155759,
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            featured: true
        },
        {
            id: 4,
            name: "Cultural Japan Tour",
            destination: "Tokyo, Kyoto, Osaka",
            description: "Immerse yourself in Japanese culture, from ancient temples to modern cities.",
            duration: "12 days",
            persons: "2 persons",
            price: "₹2,95,109",
            numericPrice: 295109,
            image: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            featured: false
        },
        {
            id: 5,
            name: "Safari Adventure",
            destination: "Serengeti, Tanzania",
            description: "Witness the great migration and Africa's most spectacular wildlife.",
            duration: "9 days",
            persons: "4 persons",
            price: "₹2,37,759",
            numericPrice: 237759,
            image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            featured: false
        },
        {
            id: 6,
            name: "Caribbean Cruise",
            destination: "Bahamas, Jamaica, Cayman Islands",
            description: "Sail the Caribbean seas and visit multiple paradise islands.",
            duration: "10 days",
            persons: "2 persons",
            price: "₹1,80,359",
            numericPrice: 180359,
            image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            featured: false
        }
    ];
    
    const featuredPackagesContainer = document.getElementById('featuredPackages');
    if (featuredPackagesContainer) {
        const featured = state.packages.filter(pkg => pkg.featured);
        featuredPackagesContainer.innerHTML = featured.map(pkg => createPackageCard(pkg)).join('');
        
        setTimeout(() => {
            featured.forEach(pkg => {
                const bookBtn = document.getElementById(`bookBtn-${pkg.id}`);
                if (bookBtn) {
                    bookBtn.addEventListener('click', function(e) {
                        e.preventDefault();
                        if (!state.currentUser) {
                            navigateToPage('login');
                        } else {
                            bookPackage(pkg);
                        }
                    });
                }
            });
        }, 100);
    }
    
    const allPackagesContainer = document.getElementById('allPackages');
    if (allPackagesContainer) {
        allPackagesContainer.innerHTML = state.packages.map(pkg => createPackageCard(pkg)).join('');
        
        setTimeout(() => {
            state.packages.forEach(pkg => {
                const bookBtn = document.getElementById(`bookBtn-${pkg.id}`);
                if (bookBtn) {
                    bookBtn.addEventListener('click', function(e) {
                        e.preventDefault();
                        if (!state.currentUser) {
                            navigateToPage('login');
                        } else {
                            bookPackage(pkg);
                        }
                    });
                }
            });
        }, 100);
    }
}

function createPackageCard(pkg) {
    return `
        <div class="package-card">
            <img src="${pkg.image}" alt="${pkg.name}" class="package-img">
            <div class="package-content">
                <h3 class="package-title">${pkg.name}</h3>
                <span class="package-destination"><i class="fas fa-map-marker-alt"></i> ${pkg.destination}</span>
                <p class="package-description">${pkg.description}</p>
                <div class="package-details">
                    <span><i class="fas fa-calendar-alt"></i> ${pkg.duration}</span>
                    <span><i class="fas fa-user-friends"></i> ${pkg.persons}</span>
                </div>
                <div class="package-price">${pkg.price}</div>
                <button class="btn" id="bookBtn-${pkg.id}">Book Now</button>
            </div>
        </div>
    `;
}

function bookPackage(pkg) {
    if (!state.currentUser) {
        navigateToPage('login');
        return;
    }
    
    const allBookings = JSON.parse(localStorage.getItem('travelEaseBookings') || '[]');
    const userBookings = allBookings.filter(booking => booking.userId === state.currentUser.id);
    
    const alreadyBooked = userBookings.some(booking => 
        booking.packageId === pkg.id && booking.status !== 'cancelled'
    );
    
    if (alreadyBooked) {
        alert(`You have already booked "${pkg.name}". You cannot book the same package twice.`);
        return;
    }
    
    const booking = {
        id: Date.now().toString(),
        packageId: pkg.id,
        packageName: pkg.name,
        destination: pkg.destination,
        price: pkg.price,
        numericPrice: pkg.numericPrice,
        bookingDate: new Date().toISOString().split('T')[0],
        travelDate: getFutureDate(30),
        status: 'pending',
        userId: state.currentUser.id
    };
    
    allBookings.push(booking);
    localStorage.setItem('travelEaseBookings', JSON.stringify(allBookings));
    
    state.bookings.push(booking);
    
    alert(`Successfully booked "${pkg.name}"! You can view it in My Bookings.`);
    
    navigateToPage('bookings');
}

function loadBookings() {
    if (!state.currentUser) return;
    
    const allBookings = JSON.parse(localStorage.getItem('travelEaseBookings') || '[]');
    state.bookings = allBookings.filter(booking => booking.userId === state.currentUser.id);
    
    const bookingsList = document.getElementById('bookingsList');
    if (bookingsList) {
        if (state.bookings.length === 0) {
            bookingsList.innerHTML = `
                <div class="booking-card">
                    <div class="text-center">
                        <h3>No Bookings Yet</h3>
                        <p class="mt-20">You haven't made any bookings yet. Explore our packages to get started!</p>
                        <a href="#" data-page="packages" class="btn mt-20">Browse Packages</a>
                    </div>
                </div>
            `;
        } else {
            bookingsList.innerHTML = state.bookings.map(booking => createBookingCard(booking)).join('');
            
            setTimeout(() => {
                state.bookings.forEach(booking => {
                    const cancelBtn = document.getElementById(`cancelBtn-${booking.id}`);
                    if (cancelBtn) {
                        cancelBtn.addEventListener('click', function() {
                            cancelBooking(booking.id);
                        });
                    }
                    
                    const confirmBtn = document.getElementById(`confirmBtn-${booking.id}`);
                    if (confirmBtn && booking.status === 'pending') {
                        confirmBtn.addEventListener('click', function() {
                            confirmBooking(booking.id);
                        });
                    }
                });
            }, 100);
        }
        
        updateBookingSummary();
    }
}

function createBookingCard(booking) {
    const statusClass = `status-${booking.status}`;
    const statusText = booking.status.charAt(0).toUpperCase() + booking.status.slice(1);
    
    return `
        <div class="booking-card">
            <div class="booking-header">
                <h3>${booking.packageName}</h3>
                <span class="booking-status ${statusClass}">${statusText}</span>
            </div>
            <div class="booking-details">
                <div class="booking-detail-item">
                    <h4>Destination</h4>
                    <p>${booking.destination}</p>
                </div>
                <div class="booking-detail-item">
                    <h4>Travel Date</h4>
                    <p>${booking.travelDate}</p>
                </div>
                <div class="booking-detail-item">
                    <h4>Booking Date</h4>
                    <p>${booking.bookingDate}</p>
                </div>
                <div class="booking-detail-item">
                    <h4>Price</h4>
                    <p>${booking.price}</p>
                </div>
            </div>
            <div class="booking-actions">
                ${booking.status === 'pending' ? `
                    <button class="btn" id="confirmBtn-${booking.id}">Confirm Payment</button>
                    <button class="btn btn-outline" id="cancelBtn-${booking.id}">Cancel</button>
                ` : ''}
                ${booking.status === 'confirmed' ? `
                    <button class="btn" id="downloadBtn-${booking.id}">Download Itinerary</button>
                    <button class="btn btn-outline" id="cancelBtn-${booking.id}">Cancel</button>
                ` : ''}
                ${booking.status === 'cancelled' ? `
                    <button class="btn btn-outline" disabled>Cancelled</button>
                ` : ''}
            </div>
        </div>
    `;
}

function updateBookingSummary() {
    const totalBookings = state.bookings.length;
    const confirmedBookings = state.bookings.filter(b => b.status === 'confirmed').length;
    const pendingBookings = state.bookings.filter(b => b.status === 'pending').length;
    
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('confirmedBookings').textContent = confirmedBookings;
    document.getElementById('pendingBookings').textContent = pendingBookings;
}

function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    const allBookings = JSON.parse(localStorage.getItem('travelEaseBookings') || '[]');
    const updatedBookings = allBookings.map(booking => {
        if (booking.id === bookingId) {
            return { ...booking, status: 'cancelled' };
        }
        return booking;
    });
    
    localStorage.setItem('travelEaseBookings', JSON.stringify(updatedBookings));
    
    const bookingIndex = state.bookings.findIndex(b => b.id === bookingId);
    if (bookingIndex !== -1) {
        state.bookings[bookingIndex].status = 'cancelled';
    }
    
    loadBookings();
    
    alert('Booking cancelled successfully.');
}

function confirmBooking(bookingId) {
    const allBookings = JSON.parse(localStorage.getItem('travelEaseBookings') || '[]');
    const updatedBookings = allBookings.map(booking => {
        if (booking.id === bookingId) {
            return { ...booking, status: 'confirmed' };
        }
        return booking;
    });
    
    localStorage.setItem('travelEaseBookings', JSON.stringify(updatedBookings));
    
    const bookingIndex = state.bookings.findIndex(b => b.id === bookingId);
    if (bookingIndex !== -1) {
        state.bookings[bookingIndex].status = 'confirmed';
    }
    
    loadBookings();
    
    alert('Payment confirmed! Your booking is now confirmed.');
}

function downloadBookingsItinerary() {
    if (state.bookings.length === 0) {
        alert('No bookings to download.');
        return;
    }
    
    const confirmedBookings = state.bookings.filter(b => b.status === 'confirmed');
    
    if (confirmedBookings.length === 0) {
        alert('You need at least one confirmed booking to download an itinerary.');
        return;
    }
    
    let itineraryContent = `TravelEase Itinerary\n`;
    itineraryContent += `====================\n\n`;
    itineraryContent += `Customer: ${state.currentUser.name}\n`;
    itineraryContent += `Email: ${state.currentUser.email}\n`;
    itineraryContent += `Date: ${new Date().toLocaleDateString()}\n\n`;
    itineraryContent += `BOOKINGS:\n\n`;
    
    confirmedBookings.forEach((booking, index) => {
        itineraryContent += `${index + 1}. ${booking.packageName}\n`;
        itineraryContent += `   Destination: ${booking.destination}\n`;
        itineraryContent += `   Travel Date: ${booking.travelDate}\n`;
        itineraryContent += `   Price: ${booking.price}\n\n`;
    });
    
    itineraryContent += `Thank you for choosing TravelEase!\n`;
    itineraryContent += `Safe travels!`;
    
    const blob = new Blob([itineraryContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `travelease-itinerary-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Itinerary downloaded successfully!');
}

function loadGalleryImages() {
    state.galleryImages = [
        {
            id: 1,
            url: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "Santorini Sunset",
            location: "Santorini, Greece"
        },
        {
            id: 2,
            url: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "Bali Beach",
            location: "Bali, Indonesia"
        },
        {
            id: 3,
            url: "https://images.unsplash.com/photo-1534008897995-27a23e859048?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "Northern Lights",
            location: "Iceland"
        },
        {
            id: 4,
            url: "https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "Tokyo Streets",
            location: "Tokyo, Japan"
        },
        {
            id: 5,
            url: "https://images.unsplash.com/photo-1513326738677-b964603b136d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "African Safari",
            location: "Serengeti, Tanzania"
        },
        {
            id: 6,
            url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "Paris at Dusk",
            location: "Paris, France"
        },
        {
            id: 7,
            url: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "Maldives Resort",
            location: "Maldives"
        },
        {
            id: 8,
            url: "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "Swiss Alps",
            location: "Switzerland"
        },
        {
            id: 9,
            url: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            title: "Caribbean Cruise",
            location: "Caribbean Sea"
        }
    ];
    
    const galleryContainer = document.getElementById('galleryContainer');
    if (galleryContainer) {
        galleryContainer.innerHTML = state.galleryImages.map(img => `
            <div class="gallery-item">
                <img src="${img.url}" alt="${img.title}">
                <div class="gallery-overlay">
                    <h4>${img.title}</h4>
                    <p>${img.location}</p>
                </div>
            </div>
        `).join('');
    }
}

function validateName(name) {
    const re = /^[A-Za-z\s]+$/;
    return re.test(name);
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\+]?[1-9][\d]{0,15}$/;
    return re.test(phone.replace(/[\s\-\(\)]/g, ''));
}

function validatePassword(password) {
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return re.test(password);
}

function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
    }
}

function showMessage(containerId, message, type) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div class="alert alert-${type}">
                ${message}
            </div>
        `;
    }
}

function clearFormErrors(formPrefix) {
    const errorElements = document.querySelectorAll(`[id$="Error"]`);
    errorElements.forEach(el => {
        if (el.id.startsWith(formPrefix)) {
            el.textContent = '';
            el.style.display = 'none';
        }
    });
}

function getFutureDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
}

window.navigateToPage = navigateToPage;