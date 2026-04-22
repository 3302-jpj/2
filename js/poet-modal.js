/**
 * 初始化诗人详情模态框
 */
function initPoetDetailModal() {
    const poetCards = document.querySelectorAll('.poet-card');
    const modal = document.getElementById('poetModal');
    const closeBtn = document.getElementById('closePoetModal');
    
    poetCards.forEach(card => {
        card.addEventListener('click', function() {
            const poetKey = this.getAttribute('data-poet');
            const data = POET_DATA[poetKey];
            if (!data) return;
            
            document.getElementById('modalPoetName').textContent = data.name;
            document.getElementById('modalPoetEra').textContent = data.era;
            document.getElementById('modalPoetFullName').textContent = data.fullName;
            document.getElementById('modalPoetTitle').querySelector('span').textContent = data.fullName;
            document.getElementById('poetPortraitImage').innerHTML = data.portrait;
            document.getElementById('modalPoetBio').textContent = data.bio;
            document.getElementById('modalPoetBridgeStory').textContent = data.bridgeStory;
            
            const poemsContainer = document.getElementById('modalPoetPoems');
            poemsContainer.innerHTML = '';
            data.poems.forEach(poem => {
                const poemItem = document.createElement('div');
                poemItem.className = 'poem-item';
                poemItem.innerHTML = '<h4><i class="fas fa-scroll"></i> ' + poem.title + '</h4><div class="poem-text-display">' + poem.content + '</div>';
                poemsContainer.appendChild(poemItem);
            });
            
            const commentsContainer = document.getElementById('modalPoetComments');
            commentsContainer.innerHTML = '';
            data.comments.forEach(comment => {
                const commentItem = document.createElement('div');
                commentItem.className = 'comment-item';
                commentItem.innerHTML = '<blockquote>' + comment.content + '</blockquote><cite>' + comment.author + '</cite>';
                commentsContainer.appendChild(commentItem);
            });
            
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            console.log('📖 打开诗人详情：' + data.name);
        });
    });
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    const overlay = modal.querySelector('.poet-modal-overlay');
    if (overlay) {
        overlay.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}