document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    const faqItems = document.querySelectorAll('.faq-item');
    
    // Contact form submission (AJAX)
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        
        // Submit via AJAX
        fetch('process_form.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showSuccessMessage();
                contactForm.reset();
            } else {
                alert('Error: ' + data.message);
            }
        })
        .catch(error => {
            alert('Network error. Please try again.');
        });
    });
    
    // FAQ accordion (unchanged)
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', function() {
            faqItems.forEach(otherItem => {
                if (otherItem !== item) otherItem.classList.remove('active');
            });
            item.classList.toggle('active');
        });
    });
});

function showSuccessMessage() {
    const successMessage = document.createElement('div');
    successMessage.className = 'success-message show';
    successMessage.innerHTML = `
        <i data-lucide="check-circle"></i>
        <span>Thank you for your message! We'll get back to you within 24 hours.</span>
    `;
    
    const formContainer = document.querySelector('.contact-form-container');
    const form = document.getElementById('contactForm');
    formContainer.insertBefore(successMessage, form);
    
    lucide.createIcons();
    setTimeout(() => successMessage.remove(), 5000);
}