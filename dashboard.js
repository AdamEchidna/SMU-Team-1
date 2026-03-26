// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    loadCourses();
    
    // Event listeners
    document.getElementById('startEvaluationBtn')?.addEventListener('click', startNewEvaluation);
    document.getElementById('viewReportsBtn')?.addEventListener('click', viewReports);
});

// Available courses (could be fetched from database)
const availableCourses = [
    {
        id: 'SCIT214',
        name: 'SCIT 214 - Application Development',
        description: 'Web and Mobile Application Development',
        teamMembers: ['Alice Johnson', 'Bob Smith', 'Carol Davis', 'David Wilson']
    },
    {
        id: 'SCIT100',
        name: 'SCIT 100 - Introduction to Computing',
        description: 'Fundamentals of Computer Science',
        teamMembers: ['Emma Brown', 'Frank Miller', 'Grace Lee', 'Henry Taylor']
    }
];

let selectedCourse = null;
let evaluationProgress = {};

function loadCourses() {
    const courseGrid = document.getElementById('courseGrid');
    
    courseGrid.innerHTML = availableCourses.map(course => `
        <div class="course-card" data-course-id="${course.id}">
            <h4>${course.name}</h4>
            <p>${course.description}</p>
            <div class="course-stats">
                <span class="team-count">${course.teamMembers.length} team members</span>
            </div>
            <button class="btn btn-outline" onclick="selectCourse('${course.id}')">Select Course</button>
        </div>
    `).join('');
}

function selectCourse(courseId) {
    selectedCourse = availableCourses.find(course => course.id === courseId);
    
    if (selectedCourse) {
        // Store selected course in localStorage for peer evaluation page
        localStorage.setItem('selectedCourse', JSON.stringify(selectedCourse));
        
        // Update UI
        updateCourseSelection(courseId);
        loadEvaluationProgress();
        showEvaluationOverview();
    }
}

function updateCourseSelection(courseId) {
    // Remove active class from all course cards
    document.querySelectorAll('.course-card').forEach(card => {
        card.classList.remove('active');
    });
    
    // Add active class to selected course
    const selectedCard = document.querySelector(`[data-course-id="${courseId}"]`);
    if (selectedCard) {
        selectedCard.classList.add('active');
    }
}

function loadEvaluationProgress() {
    if (!selectedCourse) return;
    
    // Get evaluations from localStorage (in real app, this would be from database)
    const allEvaluations = JSON.parse(localStorage.getItem('allEvaluations') || '[]');
    
    // Filter evaluations for selected course
    const courseEvaluations = allEvaluations.filter(evaluation => 
        evaluation.course === selectedCourse.name || evaluation.course === selectedCourse.id
    );
    
    // Calculate progress
    const evaluatedMembers = new Set(courseEvaluations.map(evaluation => evaluation.teamMember));
    const totalMembers = selectedCourse.teamMembers.length;
    const completedCount = evaluatedMembers.size;
    const pendingCount = totalMembers - completedCount;
    
    // Update progress display
    document.getElementById('completedCount').textContent = completedCount;
    document.getElementById('pendingCount').textContent = pendingCount;
    document.getElementById('totalCount').textContent = totalMembers;
    
    // Update team members list
    updateTeamMembersList(evaluatedMembers);
}

function updateTeamMembersList(evaluatedMembers) {
    const teamMembersList = document.getElementById('teamMembersList');
    
    teamMembersList.innerHTML = selectedCourse.teamMembers.map(member => {
        const isEvaluated = evaluatedMembers.has(member);
        const statusClass = isEvaluated ? 'evaluated' : 'pending';
        const statusText = isEvaluated ? 'Completed' : 'Pending';
        
        return `
            <div class="team-member-item ${statusClass}">
                <div class="member-info">
                    <span class="member-name">${member}</span>
                    <span class="member-status">${statusText}</span>
                </div>
                <div class="member-actions">
                    ${!isEvaluated ? 
                        `<button class="btn btn-sm btn-primary" onclick="evaluateMember('${member}')">Evaluate</button>` :
                        `<button class="btn btn-sm btn-secondary" onclick="viewEvaluation('${member}')">View</button>`
                    }
                </div>
            </div>
        `;
    }).join('');
}

function showEvaluationOverview() {
    document.getElementById('evaluationOverview').style.display = 'block';
    
    // Smooth scroll to overview
    document.getElementById('evaluationOverview').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

function startNewEvaluation() {
    if (!selectedCourse) {
        alert('Please select a course first.');
        return;
    }
    
    // Navigate to peer evaluation form
    window.location.href = 'peer-evaluation.html';
}

function evaluateMember(memberName) {
    if (!selectedCourse) {
        alert('Please select a course first.');
        return;
    }
    
    // Store the specific member to evaluate
    localStorage.setItem('evaluatingMember', memberName);
    
    // Navigate to peer evaluation form
    window.location.href = 'peer-evaluation.html';
}

function openReportsModal() {
    document.getElementById('reportsOverlay').classList.add('active');
}

function closeReportsModal() {
    document.getElementById('reportsOverlay').classList.remove('active');
}

// Close modal when clicking outside of it
document.addEventListener('click', function(e) {
    const overlay = document.getElementById('reportsOverlay');
    if (overlay && e.target === overlay) {
        closeReportsModal();
    }
});

function viewEvaluation(memberName) {
    const allEvaluations = JSON.parse(localStorage.getItem('allEvaluations') || '[]');
    const evaluation = allEvaluations.find(evaluation => 
        evaluation.teamMember === memberName && 
        (evaluation.course === selectedCourse.name || evaluation.course === selectedCourse.id)
    );
    
    if (evaluation) {
        // Calculate average rating
        const average = (
            parseInt(evaluation.contributes) +
            parseInt(evaluation.facilitates) +
            parseInt(evaluation.planning) +
            parseInt(evaluation.fosters) +
            parseInt(evaluation.manages)
        ) / 5;
        
        // Show evaluation details in a modal or alert
        const details = `
Evaluation for: ${evaluation.teamMember}
Course: ${evaluation.course}
Submitted: ${evaluation.submissionTime}

Ratings:
• Contributes to team: ${evaluation.contributes}/5
• Facilitates contribution: ${evaluation.facilitates}/5
• Planning & management: ${evaluation.planning}/5
• Fosters team environment: ${evaluation.fosters}/5
• Manages conflict: ${evaluation.manages}/5

Rating Average: ${average.toFixed(2)}/5

Comments: ${evaluation.comments || 'No comments provided'}
        `;
        
        alert(details);
    }
}

function viewReports() {
    alert('Reports feature coming soon!');
}

// Refresh dashboard when returning from evaluation
window.addEventListener('focus', function() {
    if (selectedCourse) {
        loadEvaluationProgress();
    }
});
