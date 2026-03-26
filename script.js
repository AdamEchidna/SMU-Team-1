// Form validation and submission
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('peerEvaluationForm');
    
    if (form) {
        // Load evaluation context from dashboard
        loadEvaluationContext();
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateForm()) {
                showReviewModal();
            }
        });

        // Review modal buttons
        document.getElementById('reviewEditBtn').addEventListener('click', closeReviewModal);
        document.getElementById('reviewConfirmBtn').addEventListener('click', function() {
            closeReviewModal();
            const formData = collectFormData();
            submitToDatabase(formData);
        });
    }
    
    // Load confirmation data if on confirmation page
    if (window.location.pathname.includes('confirmation.html')) {
        loadConfirmationData();
    }
});

function loadEvaluationContext() {
    const selectedCourse = JSON.parse(localStorage.getItem('selectedCourse') || 'null');
    const evaluatingMember = localStorage.getItem('evaluatingMember');
    
    if (!selectedCourse) {
        // Redirect to dashboard if no course selected
        alert('Please select a course from the dashboard first.');
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Set hidden form fields
    document.getElementById('course').value = selectedCourse.id;
    
    if (evaluatingMember) {
        document.getElementById('teamMember').value = evaluatingMember;
        
        // Update header with specific member
        document.getElementById('evaluationContext').textContent = 
            `Evaluating ${evaluatingMember} for ${selectedCourse.name}`;
    } else {
        // Show team member selection if not specified
        showTeamMemberSelection(selectedCourse);
    }
}

function showTeamMemberSelection(course) {
    const headerSection = document.querySelector('.form-section');
    
    const memberSelectionHTML = `
        <div class="form-group" id="memberSelectionGroup">
            <label for="teamMemberSelect">Select Team Member to Evaluate *</label>
            <select id="teamMemberSelect" name="teamMemberSelect" required>
                <option value="">Choose a team member</option>
                ${course.teamMembers.map(member => 
                    `<option value="${member}">${member}</option>`
                ).join('')}
            </select>
        </div>
    `;
    
    headerSection.insertAdjacentHTML('beforeend', memberSelectionHTML);
    
    // Add event listener for member selection
    document.getElementById('teamMemberSelect').addEventListener('change', function(e) {
        const selectedMember = e.target.value;
        if (selectedMember) {
            document.getElementById('teamMember').value = selectedMember;
            document.getElementById('evaluationContext').textContent = 
                `Evaluating ${selectedMember} for ${course.name}`;
            
            // Remove the selection dropdown
            document.getElementById('memberSelectionGroup').remove();
        }
    });
    
    document.getElementById('evaluationContext').textContent = 
        `Select a team member to evaluate for ${course.name}`;
}

function validateForm() {
    const course = document.getElementById('course').value;
    const teamMember = document.getElementById('teamMember').value;
    
    if (!course) {
        alert('Course information is missing. Please return to the dashboard.');
        return false;
    }
    
    if (!teamMember) {
        alert('Please select a team member to evaluate.');
        return false;
    }

    const requiredRadioGroups = ['contributes', 'facilitates', 'planning', 'fosters', 'manages'];
    
    for (let group of requiredRadioGroups) {
        const selected = document.querySelector(`input[name="${group}"]:checked`);
        if (!selected) {
            alert('Please complete all evaluation criteria.');
            return false;
        }
    }
    
    return true;
}

function collectFormData() {
    const studentIdField = document.getElementById('studentId');
    const commentsField = document.getElementById('comments');
    const selectedCourse = JSON.parse(localStorage.getItem('selectedCourse') || 'null');
    
    const formData = {
        studentId: studentIdField ? studentIdField.value : 'STUDENT_001',
        course: selectedCourse ? selectedCourse.name : document.getElementById('course').value,
        courseId: document.getElementById('course').value,
        teamMember: document.getElementById('teamMember').value,
        contributes: document.querySelector('input[name="contributes"]:checked')?.value,
        facilitates: document.querySelector('input[name="facilitates"]:checked')?.value,
        planning: document.querySelector('input[name="planning"]:checked')?.value,
        fosters: document.querySelector('input[name="fosters"]:checked')?.value,
        manages: document.querySelector('input[name="manages"]:checked')?.value,
        comments: commentsField ? commentsField.value : '',
        submissionTime: new Date().toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        })
    };
    
    return formData;
}

function saveToLocalStorage(formData) {
    localStorage.setItem('lastEvaluation', JSON.stringify(formData));
    
    let evaluations = JSON.parse(localStorage.getItem('allEvaluations') || '[]');
    evaluations.push(formData);
    localStorage.setItem('allEvaluations', JSON.stringify(evaluations));
}

function submitToDatabase(formData) {
    const submitBtn = document.querySelector('.btn-primary');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;

    fetch('/api/submit-evaluation', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        return response.text();
    })
    .then(data => {
        // Success - webhook returns empty response with 200 status
        saveToLocalStorage(formData);
        window.location.href = 'confirmation.html';
    })
    .catch(error => {
        console.error('Error:', error);
        // Show error popup and stay on form
        alert('❌ Form submission failed!\n\nError: ' + error.message + '\n\nPlease check your connection and try again.');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

function loadConfirmationData() {
    const lastEval = JSON.parse(localStorage.getItem('lastEvaluation'));
    
    if (lastEval) {
        const confirmedCourse = document.getElementById('confirmedCourse');
        const confirmedMember = document.getElementById('confirmedMember');
        const submissionTime = document.getElementById('submissionTime');
        
        if (confirmedCourse) confirmedCourse.textContent = lastEval.course;
        if (confirmedMember) confirmedMember.textContent = lastEval.teamMember;
        if (submissionTime) submissionTime.textContent = lastEval.submissionTime;
    }
}

function showReviewModal() {
    const formData = collectFormData();
    const reviewBody = document.getElementById('reviewBody');
    
    const ratingLabels = {
        1: 'Poor',
        2: 'Below Average',
        3: 'Average',
        4: 'Good',
        5: 'Excellent'
    };

    const criteriaNames = {
        contributes: 'Contributes to Team',
        facilitates: 'Facilitates Contribution',
        planning: 'Planning & Management',
        fosters: 'Fosters Team Environment',
        manages: 'Manages Conflict'
    };

    let ratingsHTML = '';
    let total = 0;
    for (let [key, name] of Object.entries(criteriaNames)) {
        const val = parseInt(formData[key]);
        total += val;
        ratingsHTML += `
            <div class="review-item">
                <span class="review-item-label">${name}</span>
                <span class="review-rating">${val}/5 — ${ratingLabels[val]}</span>
            </div>`;
    }

    reviewBody.innerHTML = `
        <div class="review-detail-group">
            <h4>Evaluation Details</h4>
            <div class="review-item">
                <span class="review-item-label">Course</span>
                <span class="review-item-value">${formData.course}</span>
            </div>
            <div class="review-item">
                <span class="review-item-label">Team Member</span>
                <span class="review-item-value">${formData.teamMember}</span>
            </div>
        </div>
        <div class="review-detail-group">
            <h4>Ratings</h4>
            ${ratingsHTML}
            <div class="review-item" style="margin-top: 0.5rem; padding-top: 0.75rem; border-top: 2px solid var(--smu-medium-gray);">
                <span class="review-item-label" style="font-weight: 600;">Overall Score</span>
                <span class="review-rating">${total}/25</span>
            </div>
        </div>
        ${formData.comments ? `
        <div class="review-detail-group">
            <h4>Comments</h4>
            <div class="review-comments">${formData.comments}</div>
        </div>` : ''}
    `;

    document.getElementById('reviewOverlay').classList.add('active');
}

function closeReviewModal() {
    document.getElementById('reviewOverlay').classList.remove('active');
}

function discardForm() {
    if (confirm('Are you sure you want to discard your evaluation? All entered data will be lost.')) {
        const form = document.getElementById('peerEvaluationForm');
        
        // Clear all radio buttons
        form.querySelectorAll('input[type="radio"]').forEach(radio => radio.checked = false);
        
        // Clear textarea
        const comments = document.getElementById('comments');
        if (comments) comments.value = '';
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}
