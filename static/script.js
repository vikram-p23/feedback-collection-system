const API_BASE = window.location.origin;

// Star rating functionality
const stars = document.querySelectorAll('.star');
const ratingInput = document.getElementById('rating');

stars.forEach(star => {
    star.addEventListener('click', function() {
        const value = this.getAttribute('data-value');
        ratingInput.value = value;
        updateStars(value);
    });
});

function updateStars(rating) {
    stars.forEach(star => {
        const starValue = star.getAttribute('data-value');
        if (starValue <= rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

ratingInput.addEventListener('input', function() {
    updateStars(this.value);
});

// Add feedback form submission
document.getElementById('feedbackForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const feedback = {
        student_name: document.getElementById('studentName').value,
        course_name: document.getElementById('courseName').value,
        feedback_text: document.getElementById('feedbackText').value,
        rating: parseInt(document.getElementById('rating').value)
    };

    try {
        const response = await fetch(`${API_BASE}/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(feedback)
        });

        if (response.ok) {
            showMessage('Feedback added successfully!', 'success');
            this.reset();
            updateStars(0);
            loadFeedback();
        } else {
            const error = await response.json();
            showMessage(error.detail || 'Failed to add feedback', 'error');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error');
    }
});

// Load all feedback
async function loadFeedback() {
    try {
        const response = await fetch(`${API_BASE}/feedback`);
        const feedbacks = await response.json();

        const feedbackList = document.getElementById('feedbackList');

        if (feedbacks.length === 0) {
            feedbackList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <h3>No feedback yet</h3>
                    <p>Be the first to add feedback!</p>
                </div>
            `;
            return;
        }

        feedbackList.innerHTML = feedbacks.map(feedback => `
            <div class="feedback-card">
                <div class="feedback-header">
                    <span class="feedback-id">ID: ${feedback.id}</span>
                    <span class="feedback-rating">${'★'.repeat(feedback.rating)}${'☆'.repeat(5-feedback.rating)}</span>
                </div>
                <div class="feedback-body">
                    <h3>${feedback.student_name}</h3>
                    <p class="feedback-course">📚 ${feedback.course_name}</p>
                    <p class="feedback-text">"${feedback.feedback_text}"</p>
                    <p class="feedback-meta">
                        Created: ${new Date(feedback.created_at).toLocaleString()}<br>
                        Updated: ${new Date(feedback.updated_at).toLocaleString()}
                    </p>
                    <div class="feedback-actions">
                        <button class="btn btn-edit" onclick="editFeedback(${feedback.id})">✏️ Edit</button>
                        <button class="btn btn-delete" onclick="deleteFeedback(${feedback.id})">🗑️ Delete</button>
                    </div>
                </div>
            </div>
        `).join('');

    } catch (error) {
        showMessage('Failed to load feedback: ' + error.message, 'error');
    }
}

// Edit feedback
async function editFeedback(id) {
    try {
        const response = await fetch(`${API_BASE}/feedback/${id}`);
        const feedback = await response.json();

        document.getElementById('editId').value = feedback.id;
        document.getElementById('editStudentName').value = feedback.student_name;
        document.getElementById('editCourseName').value = feedback.course_name;
        document.getElementById('editFeedbackText').value = feedback.feedback_text;
        document.getElementById('editRating').value = feedback.rating;

        document.getElementById('editModal').style.display = 'block';
    } catch (error) {
        showMessage('Failed to load feedback: ' + error.message, 'error');
    }
}

// Update feedback
document.getElementById('editForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const id = document.getElementById('editId').value;
    const feedback = {
        student_name: document.getElementById('editStudentName').value,
        course_name: document.getElementById('editCourseName').value,
        feedback_text: document.getElementById('editFeedbackText').value,
        rating: parseInt(document.getElementById('editRating').value)
    };

    try {
        const response = await fetch(`${API_BASE}/feedback/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(feedback)
        });

        if (response.ok) {
            showMessage('Feedback updated successfully!', 'success');
            document.getElementById('editModal').style.display = 'none';
            loadFeedback();
        } else {
            const error = await response.json();
            showMessage(error.detail || 'Failed to update feedback', 'error');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error');
    }
});

// Delete feedback
async function deleteFeedback(id) {
    if (!confirm('Are you sure you want to delete this feedback?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/feedback/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showMessage('Feedback deleted successfully!', 'success');
            loadFeedback();
        } else {
            const error = await response.json();
            showMessage(error.detail || 'Failed to delete feedback', 'error');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error');
    }
}

// Modal controls
document.querySelector('.close').addEventListener('click', function() {
    document.getElementById('editModal').style.display = 'none';
});

window.addEventListener('click', function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// Show message
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;

    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// Load feedback on page load
loadFeedback();
