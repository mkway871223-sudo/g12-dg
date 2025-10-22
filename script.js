// 투두리스트 애플리케이션
class TodoApp {
    constructor() {
        this.todos = [];
        this.currentDate = new Date();
        this.editingTodoId = null;
        
        this.init();
    }

    init() {
        this.loadTodos();
        this.bindEvents();
        this.setDefaultDate();
        this.switchView('calendar'); // 기본 뷰를 달력으로 설정
        this.renderListView();
        this.renderCalendar();
        
        // 초기화 완료 메시지
        console.log('투두리스트 앱이 초기화되었습니다. 저장된 할 일 개수:', this.todos.length);
    }

    // 이벤트 바인딩
    bindEvents() {
        // 할 일 추가
        document.getElementById('addTodoBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 뷰 전환
        document.getElementById('listViewBtn').addEventListener('click', () => this.switchView('list'));
        document.getElementById('calendarViewBtn').addEventListener('click', () => this.switchView('calendar'));

        // 달력 네비게이션
        document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));

        // 모달 이벤트
        document.getElementById('saveEditBtn').addEventListener('click', () => this.saveEdit());
        document.getElementById('cancelEditBtn').addEventListener('click', () => this.closeModal());
    }

    // 할 일 추가
    addTodo() {
        const input = document.getElementById('todoInput');
        const dateInput = document.getElementById('todoDate');
        
        const text = input.value.trim();
        const date = dateInput.value;

        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }

        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderListView();
        this.renderCalendar();
        
        // 저장 확인 메시지
        console.log('새 할 일이 추가되었습니다:', todo);
        
        // 성공 메시지 표시
        this.showSuccessMessage(`"${text}" 할 일이 ${this.formatDate(date)}에 추가되었습니다!`);

        // 입력 필드 초기화
        input.value = '';
        dateInput.value = '';
        
        // 입력 필드에 포커스
        input.focus();
    }

    // 할 일 삭제
    deleteTodo(id) {
        if (confirm('정말로 삭제하시겠습니까?')) {
            const deletedTodo = this.todos.find(todo => todo.id === id);
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.renderListView();
            this.renderCalendar();
            
            // 삭제 확인 메시지
            console.log('할 일이 삭제되었습니다:', deletedTodo);
        }
    }

    // 할 일 수정
    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        this.editingTodoId = id;
        document.getElementById('editTodoInput').value = todo.text;
        document.getElementById('editTodoDate').value = todo.date;
        document.getElementById('editModal').classList.remove('hidden');
    }

    // 수정 저장
    saveEdit() {
        const text = document.getElementById('editTodoInput').value.trim();
        const date = document.getElementById('editTodoDate').value;

        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }

        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }

        if (!this.editingTodoId) {
            alert('수정할 할 일을 찾을 수 없습니다.');
            this.closeModal();
            return;
        }

        const todo = this.todos.find(t => t.id === this.editingTodoId);
        if (todo) {
            const oldTodo = { ...todo };
            todo.text = text;
            todo.date = date;
            todo.updatedAt = new Date().toISOString();
            
            this.saveTodos();
            this.renderListView();
            this.renderCalendar();
            
            // 수정 확인 메시지
            console.log('할 일이 수정되었습니다:', { old: oldTodo, new: todo });
            alert('할 일이 성공적으로 수정되었습니다!');
        } else {
            alert('수정할 할 일을 찾을 수 없습니다.');
        }

        this.closeModal();
    }

    // 모달 닫기
    closeModal() {
        document.getElementById('editModal').classList.add('hidden');
        this.editingTodoId = null;
    }

    // 뷰 전환
    switchView(view) {
        const listView = document.getElementById('listView');
        const calendarView = document.getElementById('calendarView');
        const listBtn = document.getElementById('listViewBtn');
        const calendarBtn = document.getElementById('calendarViewBtn');

        if (view === 'list') {
            listView.classList.remove('hidden');
            calendarView.classList.add('hidden');
            listBtn.classList.add('active');
            calendarBtn.classList.remove('active');
        } else {
            listView.classList.add('hidden');
            calendarView.classList.remove('hidden');
            listBtn.classList.remove('active');
            calendarBtn.classList.add('active');
            this.renderCalendar();
        }
    }

    // 리스트 뷰 렌더링
    renderListView() {
        const todoList = document.getElementById('todoList');
        todoList.innerHTML = '';

        if (this.todos.length === 0) {
            todoList.innerHTML = '<li style="text-align: center; color: #888; padding: 20px;">등록된 할 일이 없습니다.</li>';
            return;
        }

        // 날짜순으로 정렬
        const sortedTodos = [...this.todos].sort((a, b) => new Date(a.date) - new Date(b.date));

        sortedTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = 'todo-item';
            li.innerHTML = `
                <div class="todo-content">
                    <div class="todo-text">${todo.text}</div>
                    <div class="todo-date">📅 ${this.formatDate(todo.date)}</div>
                </div>
                <div class="todo-actions">
                    <button class="edit-btn" onclick="app.editTodo(${todo.id})">수정</button>
                    <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">삭제</button>
                </div>
            `;
            todoList.appendChild(li);
        });
    }

    // 달력 렌더링
    renderCalendar() {
        const currentMonth = document.getElementById('currentMonth');
        const calendarDays = document.getElementById('calendarDays');
        
        // 한국시간 기준으로 현재 날짜 설정
        const now = new Date();
        const koreanTime = new Date(now.getTime() + (9 * 60 * 60 * 1000));
        
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        currentMonth.textContent = `${year}년 ${month + 1}월`;
        
        // 달력 그리드 생성
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        calendarDays.innerHTML = '';
        
        // 42일 (6주) 표시
        for (let i = 0; i < 42; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            // 다른 달의 날짜 스타일
            if (date.getMonth() !== month) {
                dayElement.classList.add('other-month');
            }
            
            // 오늘 날짜 스타일 (한국시간 기준)
            const koreanTime = new Date(now.getTime() + (9 * 60 * 60 * 1000));
            if (date.toDateString() === koreanTime.toDateString()) {
                dayElement.classList.add('today');
            }
            
            dayElement.innerHTML = `
                <div class="day-number">${date.getDate()}</div>
                <div class="day-todos"></div>
            `;
            
            // 해당 날짜의 할 일들 표시
            const dayTodos = dayElement.querySelector('.day-todos');
            const dateString = this.formatDateForInput(date);
            const todosForDay = this.todos.filter(todo => todo.date === dateString);
            
            // 할 일 개수 표시
            if (todosForDay.length > 0) {
                const todoCount = document.createElement('div');
                todoCount.className = 'todo-count';
                todoCount.textContent = `${todosForDay.length}개`;
                dayTodos.appendChild(todoCount);
            }
            
            // 할 일 목록 표시 (최대 3개까지만)
            const maxDisplay = 3;
            const displayTodos = todosForDay.slice(0, maxDisplay);
            
            displayTodos.forEach((todo, index) => {
                const todoPreview = document.createElement('div');
                todoPreview.className = 'todo-preview';
                todoPreview.textContent = `${index + 1}. ${todo.text}`;
                todoPreview.title = `${todo.text} (${this.formatDate(todo.date)})`; // 툴팁
                dayTodos.appendChild(todoPreview);
            });
            
            // 더 많은 할 일이 있는 경우 표시
            if (todosForDay.length > maxDisplay) {
                const moreTodos = document.createElement('div');
                moreTodos.className = 'more-todos';
                moreTodos.textContent = `+${todosForDay.length - maxDisplay}개 더`;
                moreTodos.title = `총 ${todosForDay.length}개의 할 일이 있습니다`;
                dayTodos.appendChild(moreTodos);
            }
            
            calendarDays.appendChild(dayElement);
        }
    }

    // 달력 월 변경
    changeMonth(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.renderCalendar();
    }

    // 날짜 포맷팅 (표시용) - 한국시간 기준
    formatDate(dateString) {
        const date = new Date(dateString + 'T00:00:00+09:00'); // 한국시간으로 파싱
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
        const weekday = weekdays[date.getDay()];
        
        return `${year}년 ${month}월 ${day}일 (${weekday})`;
    }

    // 날짜 포맷팅 (입력용)
    formatDateForInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // 로컬스토리지에 저장
    saveTodos() {
        try {
            // 로컬스토리지 지원 여부 확인
            if (typeof(Storage) !== "undefined") {
                localStorage.setItem('todos', JSON.stringify(this.todos));
                console.log('할 일이 저장되었습니다:', this.todos);
            } else {
                console.warn('로컬스토리지를 지원하지 않는 브라우저입니다.');
                alert('이 브라우저는 데이터 저장을 지원하지 않습니다. 다른 브라우저를 사용해주세요.');
            }
        } catch (error) {
            console.error('저장 중 오류가 발생했습니다:', error);
            alert('저장 중 오류가 발생했습니다. 브라우저의 저장 공간을 확인해주세요.');
        }
    }

    // 로컬스토리지에서 불러오기
    loadTodos() {
        try {
            // 로컬스토리지 지원 여부 확인
            if (typeof(Storage) !== "undefined") {
                const saved = localStorage.getItem('todos');
                if (saved) {
                    this.todos = JSON.parse(saved);
                    console.log('저장된 할 일을 불러왔습니다:', this.todos);
                } else {
                    console.log('저장된 할 일이 없습니다.');
                }
            } else {
                console.warn('로컬스토리지를 지원하지 않는 브라우저입니다.');
                this.todos = [];
            }
        } catch (error) {
            console.error('불러오기 중 오류가 발생했습니다:', error);
            this.todos = [];
        }
    }

    // 한국시간 기준으로 기본 날짜 설정
    setDefaultDate() {
        const now = new Date();
        // 한국시간 (UTC+9) 계산
        const koreanTime = new Date(now.getTime() + (9 * 60 * 60 * 1000));
        const dateString = this.formatDateForInput(koreanTime);
        document.getElementById('todoDate').value = dateString;
    }

    // 성공 메시지 표시
    showSuccessMessage(message) {
        // 기존 메시지가 있다면 제거
        const existingMessage = document.querySelector('.success-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // 새 메시지 생성
        const messageElement = document.createElement('div');
        messageElement.className = 'success-message';
        messageElement.textContent = message;
        
        // 메시지 스타일 적용
        messageElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #a8e6cf 0%, #88d8c0 100%);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(168, 230, 207, 0.4);
            z-index: 1000;
            font-weight: 600;
            max-width: 300px;
            animation: slideIn 0.3s ease-out;
        `;

        // 애니메이션 CSS 추가
        if (!document.querySelector('#success-animation')) {
            const style = document.createElement('style');
            style.id = 'success-animation';
            style.textContent = `
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        // 메시지를 DOM에 추가
        document.body.appendChild(messageElement);

        // 3초 후 자동 제거
        setTimeout(() => {
            messageElement.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.remove();
                }
            }, 300);
        }, 3000);
    }
}

// 앱 초기화
const app = new TodoApp();

// 모달 외부 클릭시 닫기
document.getElementById('editModal').addEventListener('click', (e) => {
    if (e.target.id === 'editModal') {
        app.closeModal();
    }
});

// ESC 키로 모달 닫기
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        app.closeModal();
    }
});
