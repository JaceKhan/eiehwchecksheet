/**
 * A7-1 Let's Speak 1 - 숙제 체크 관리 시스템
 * Main JavaScript Application (Local Storage Version)
 * 날짜 계산 수정된 버전 - 월~금만 처리
 */

class HomeworkCheckSystem {
    constructor() {
        this.students = [];
        this.homeworkChecks = [];
        this.currentWeekStart = this.getCurrentWeek(); // 월요일 날짜 저장
        this.currentTeacher = 'Erica T';
        this.classes = [];
        this.currentClass = null;
        this.studentChart = null;
        this.dailyChart = null;
        
        this.init();
    }

    /**
     * 시스템 초기화
     */
    async init() {
        this.setupEventListeners();
        this.loadData();
        this.updateWeekDisplay();
        this.showTab('students');
    }

    /**
     * 이벤트 리스너 설정
     */
    setupEventListeners() {
        // Tab navigation
        document.getElementById('tab-students').addEventListener('click', () => this.showTab('students'));
        document.getElementById('tab-homework').addEventListener('click', () => this.showTab('homework'));
        document.getElementById('tab-statistics').addEventListener('click', () => this.showTab('statistics'));

        // Student management
        document.getElementById('add-student-btn').addEventListener('click', () => this.showAddStudentForm());
        document.getElementById('add-sample-students-btn').addEventListener('click', () => this.addSampleStudents());
        document.getElementById('cancel-student-btn').addEventListener('click', () => this.hideAddStudentForm());
        document.getElementById('student-form').addEventListener('submit', (e) => this.handleAddStudent(e));
        document.getElementById('go-to-students').addEventListener('click', () => this.showTab('students'));

        // Homework management - 수정된 주간 네비게이션
        document.getElementById('prev-week').addEventListener('click', () => this.changeWeek(-1));
        document.getElementById('next-week').addEventListener('click', () => this.changeWeek(1));
        document.getElementById('current-week').addEventListener('click', () => this.goToCurrentWeek());
        document.getElementById('teacher-name').addEventListener('change', (e) => this.handleTeacherChange(e));

        // Class management
        document.getElementById('manage-classes-btn').addEventListener('click', () => this.showClassManagement());
        document.getElementById('close-class-modal').addEventListener('click', () => this.hideClassManagement());
        document.getElementById('new-class-form').addEventListener('submit', (e) => this.handleAddClass(e));
        document.getElementById('class-selector').addEventListener('change', (e) => this.handleClassChange(e));
    }

    /**
     * 현재 주의 월요일 날짜 가져오기 (수정된 버전)
     */
    getCurrentWeek() {
        const today = new Date();
        const day = today.getDay(); // 0: 일요일, 1: 월요일, ..., 6: 토요일
        const monday = new Date(today);
        
        // 월요일까지 되돌아가기 (일요일인 경우 6일 전, 그 외에는 (요일-1)일 전)
        const daysFromMonday = day === 0 ? 6 : day - 1;
        monday.setDate(today.getDate() - daysFromMonday);
        
        // YYYY-MM-DD 형식으로 반환
        return monday.toISOString().split('T')[0];
    }

    /**
     * 이번 주로 돌아가기
     */
    goToCurrentWeek() {
        this.currentWeekStart = this.getCurrentWeek();
        this.updateWeekDisplay();
        this.renderHomeworkTable();
        this.updateStatistics();
    }

    /**
     * 주간 변경 (수정된 버전)
     */
    changeWeek(direction) {
        const currentDate = new Date(this.currentWeekStart);
        currentDate.setDate(currentDate.getDate() + (direction * 7)); // 7일씩 이동
        this.currentWeekStart = currentDate.toISOString().split('T')[0];
        
        this.updateWeekDisplay();
        this.renderHomeworkTable();
        this.updateStatistics();
    }

    /**
     * 주간 표시 업데이트
     */
    updateWeekDisplay() {
        const weekDates = this.getWeekDates(this.currentWeekStart);
        const startDate = new Date(weekDates[0]);
        const endDate = new Date(weekDates[4]); // 금요일
        
        const startMonth = startDate.getMonth() + 1;
        const startDay = startDate.getDate();
        const endMonth = endDate.getMonth() + 1;
        const endDay = endDate.getDate();
        
        let displayText;
        if (startMonth === endMonth) {
            displayText = `${startMonth}월 ${startDay}일 - ${endDay}일 (월-금)`;
        } else {
            displayText = `${startMonth}월 ${startDay}일 - ${endMonth}월 ${endDay}일 (월-금)`;
        }
        
        // 연도도 표시하도록 개선
        const currentYear = startDate.getFullYear();
        const displayTextWithYear = `${currentYear}년 ${displayText}`;
        
        document.getElementById('week-display').textContent = displayTextWithYear;
    }

    /**
     * 주간 날짜 배열 생성 (월-금만, 수정된 버전)
     */
    getWeekDates(mondayDate) {
        const dates = [];
        const startDate = new Date(mondayDate);
        
        // 월요일부터 금요일까지만 (0-4, 총 5일)
        for (let i = 0; i < 5; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            dates.push(date.toISOString().split('T')[0]);
        }
        
        return dates;
    }

    /**
     * 데이터 로드
     */
    loadData() {
        // Classes 로드
        const classesData = localStorage.getItem('homework_classes');
        this.classes = classesData ? JSON.parse(classesData) : [
            {
                id: 'a7-1-lets-speak-1',
                name: 'A7-1 Let\'s Speak 1',
                schedule: '월-금 15:10-16:00',
                description: '기본 영어 회화 수업',
                teacher: 'Erica T'
            },
            {
                id: 'a7-2-lets-speak-2',
                name: 'A7-2 Let\'s Speak 2',
                schedule: '월-금 16:10-17:00',
                description: '중급 영어 회화 수업',
                teacher: 'Sarah Kim'
            },
            {
                id: 'b8-1-grammar-basics',
                name: 'B8-1 Grammar Basics',
                schedule: '화-목 14:00-15:00',
                description: '기초 문법 수업',
                teacher: 'David Park'
            },
            {
                id: 'c9-1-advanced-conversation',
                name: 'C9-1 Advanced Conversation',
                schedule: '월-수-금 17:00-18:00',
                description: '고급 회화 수업',
                teacher: 'Lisa Choi'
            }
        ];

        // 현재 클래스 설정
        const currentClassId = localStorage.getItem('current_class') || 'a7-1-lets-speak-1';
        this.currentClass = this.classes.find(c => c.id === currentClassId) || this.classes[0];

        // 현재 클래스 데이터 로드
        this.loadClassData();
        this.updateClassSelector();
        this.updateClassInfo();
        
        // 현재 반의 선생님으로 설정
        this.currentTeacher = this.currentClass.teacher || 'Erica T';
    }

    /**
     * 현재 클래스 데이터 로드
     */
    loadClassData() {
        const classKey = `homework_students_${this.currentClass.id}`;
        const checksKey = `homework_checks_${this.currentClass.id}`;

        const studentsData = localStorage.getItem(classKey);
        const checksData = localStorage.getItem(checksKey);

        this.students = studentsData ? JSON.parse(studentsData) : [];
        this.homeworkChecks = checksData ? JSON.parse(checksData) : [];
    }

    /**
     * 데이터 저장
     */
    saveData() {
        // Classes 저장
        localStorage.setItem('homework_classes', JSON.stringify(this.classes));
        localStorage.setItem('current_class', this.currentClass.id);

        // 현재 클래스 데이터 저장
        const classKey = `homework_students_${this.currentClass.id}`;
        const checksKey = `homework_checks_${this.currentClass.id}`;

        localStorage.setItem(classKey, JSON.stringify(this.students));
        localStorage.setItem(checksKey, JSON.stringify(this.homeworkChecks));
    }

    /**
     * 클래스 선택기 업데이트
     */
    updateClassSelector() {
        const selector = document.getElementById('class-selector');
        selector.innerHTML = '';
        
        this.classes.forEach(cls => {
            const option = document.createElement('option');
            option.value = cls.id;
            option.textContent = cls.name;
            option.selected = cls.id === this.currentClass.id;
            selector.appendChild(option);
        });
    }

    /**
     * 클래스 정보 업데이트
     */
    updateClassInfo() {
        document.getElementById('current-class-title').textContent = this.currentClass.name;
        document.getElementById('class-schedule').textContent = this.currentClass.schedule;
    }

    /**
     * 선생님 선택기 업데이트
     */
    updateTeacherSelector() {
        const teacherSelector = document.getElementById('teacher-name');
        if (teacherSelector) {
            teacherSelector.value = this.currentTeacher;
        }
    }

    /**
     * 탭 표시
     */
    showTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.add('hidden');
        });

        // Remove active class from all tab buttons
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active', 'border-blue-600', 'text-gray-700');
            btn.classList.add('border-transparent', 'text-gray-500');
        });

        // Show selected tab
        document.getElementById(`${tabName}-tab`).classList.remove('hidden');

        // Add active class to selected tab button
        const activeBtn = document.getElementById(`tab-${tabName}`);
        activeBtn.classList.add('active', 'border-blue-600', 'text-gray-700');
        activeBtn.classList.remove('border-transparent', 'text-gray-500');

        // Render content based on tab
        if (tabName === 'students') {
            this.renderStudents();
        } else if (tabName === 'homework') {
            this.renderHomeworkTable();
        } else if (tabName === 'statistics') {
            this.updateStatistics();
        }
    }

    /**
     * 학생 추가 폼 표시
     */
    showAddStudentForm() {
        document.getElementById('add-student-form').classList.remove('hidden');
        document.getElementById('student-name').focus();
    }

    /**
     * 학생 추가 폼 숨기기
     */
    hideAddStudentForm() {
        document.getElementById('add-student-form').classList.add('hidden');
        document.getElementById('student-form').reset();
    }

    /**
     * 샘플 학생 추가
     */
    addSampleStudents() {
        const sampleStudents = [
            { name: '김민수', color: 'blue' },
            { name: '이지은', color: 'green' },
            { name: '박서준', color: 'purple' },
            { name: '최유진', color: 'red' },
            { name: '정다은', color: 'yellow' }
        ];

        let addedCount = 0;
        sampleStudents.forEach(sample => {
            // 중복 이름 체크
            if (!this.students.some(student => student.name === sample.name)) {
                const student = {
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                    name: sample.name,
                    color: sample.color,
                    createdAt: new Date().toISOString()
                };
                this.students.push(student);
                addedCount++;
            }
        });

        if (addedCount > 0) {
            this.saveData();
            this.renderStudents();
            alert(`${addedCount}명의 샘플 학생이 추가되었습니다.`);
        } else {
            alert('샘플 학생이 이미 모두 존재합니다.');
        }
    }

    /**
     * 학생 추가 처리
     */
    handleAddStudent(e) {
        e.preventDefault();
        
        const name = document.getElementById('student-name').value.trim();
        const color = document.getElementById('student-color').value;

        if (!name) {
            alert('학생 이름을 입력해주세요.');
            return;
        }

        // 중복 이름 체크
        if (this.students.some(student => student.name === name)) {
            alert('이미 존재하는 학생 이름입니다.');
            return;
        }

        const student = {
            id: Date.now().toString(),
            name: name,
            color: color,
            createdAt: new Date().toISOString()
        };

        this.students.push(student);
        this.saveData();
        this.renderStudents();
        this.hideAddStudentForm();
    }

    /**
     * 학생 삭제
     */
    deleteStudent(studentId) {
        if (confirm('이 학생을 삭제하시겠습니까?\n관련된 모든 숙제 기록도 함께 삭제됩니다.')) {
            this.students = this.students.filter(student => student.id !== studentId);
            this.homeworkChecks = this.homeworkChecks.filter(check => check.studentId !== studentId);
            this.saveData();
            this.renderStudents();
        }
    }

    /**
     * 학생 목록 렌더링
     */
    renderStudents() {
        const container = document.getElementById('students-grid');
        
        if (this.students.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center py-8">
                    <i class="fas fa-user-plus text-4xl text-gray-400 mb-4"></i>
                    <h3 class="text-lg font-medium text-gray-600 mb-2">학생이 없습니다</h3>
                    <p class="text-gray-500">위의 "학생 추가" 버튼을 클릭해서 첫 번째 학생을 추가해보세요.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.students.map(student => `
            <div class="student-card bg-${student.color}-50 border border-${student.color}-200 rounded-lg p-4">
                <div class="flex justify-between items-start mb-3">
                    <div class="flex items-center">
                        <div class="w-8 h-8 bg-${student.color}-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                            ${student.name ? student.name.charAt(0) : '?'}
                        </div>
                        <h3 class="font-medium text-gray-800">${student.name}</h3>
                    </div>
                    <button onclick="homeworkSystem.deleteStudent('${student.id}')" 
                            class="text-gray-400 hover:text-red-500 text-sm">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="text-sm text-gray-600">
                    <div class="mb-1">
                        <i class="fas fa-calendar mr-1"></i>
                        등록: ${new Date(student.createdAt).toLocaleDateString()}
                    </div>
                    <div>
                        <i class="fas fa-chart-line mr-1"></i>
                        완료율: ${this.getStudentCompletionRate(student.id)}%
                    </div>
                </div>
            </div>
        `).join('');
    }

    /**
     * 학생 완료율 계산
     */
    getStudentCompletionRate(studentId) {
        const weekDates = this.getWeekDates(this.currentWeekStart);
        const checks = this.homeworkChecks.filter(check => 
            check.studentId === studentId && 
            weekDates.includes(check.date) &&
            check.teacher === this.currentTeacher
        );
        
        const completedCount = checks.filter(check => check.completed).length;
        const rate = weekDates.length > 0 ? Math.round((completedCount / weekDates.length) * 100) : 0;
        return rate;
    }

    /**
     * 전체 완료율 계산
     */
    getOverallCompletionRate() {
        if (this.students.length === 0) return 0;
        
        const weekDates = this.getWeekDates(this.currentWeekStart);
        let totalCompletions = 0;
        let totalPossible = this.students.length * weekDates.length;

        this.students.forEach(student => {
            weekDates.forEach(date => {
                const check = this.getHomeworkCheck(student.id, date);
                if (check && check.completed) {
                    totalCompletions++;
                }
            });
        });

        return totalPossible > 0 ? Math.round((totalCompletions / totalPossible) * 100) : 0;
    }

    /**
     * 숙제 테이블 렌더링
     */
    renderHomeworkTable() {
        const container = document.getElementById('homework-table-container');
        const noStudentsMsg = document.getElementById('no-students-message');

        if (this.students.length === 0) {
            container.innerHTML = '';
            noStudentsMsg.classList.remove('hidden');
            return;
        }

        noStudentsMsg.classList.add('hidden');
        
        const weekDates = this.getWeekDates(this.currentWeekStart);
        const dayNames = ['월', '화', '수', '목', '금'];

        const tableHTML = `
            <table class="w-full">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">학생</th>
                        ${weekDates.map((date, index) => `
                            <th class="px-4 py-3 text-center text-sm font-medium text-gray-700 border-b">
                                <div>${dayNames[index]}</div>
                                <div class="text-xs text-gray-500">${new Date(date).getDate()}일</div>
                            </th>
                        `).join('')}
                        <th class="px-4 py-3 text-center text-sm font-medium text-gray-700 border-b">완료율</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.students.map(student => {
                        const completionRate = this.getStudentCompletionRate(student.id);
                        return `
                            <tr class="border-b hover:bg-gray-50">
                                <td class="px-4 py-3">
                                    <div class="flex items-center">
                                        <div class="w-6 h-6 bg-${student.color}-500 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2">
                                            ${student.name ? student.name.charAt(0) : '?'}
                                        </div>
                                        <span class="font-medium">${student.name}</span>
                                    </div>
                                </td>
                                ${weekDates.map(date => {
                                    const check = this.getHomeworkCheck(student.id, date);
                                    const isCompleted = check && check.completed;
                                    return `
                                        <td class="px-4 py-3 text-center">
                                            <button onclick="homeworkSystem.toggleHomework('${student.id}', '${date}')"
                                                    class="homework-checkbox w-8 h-8 rounded-full border-2 transition-all ${
                                                        isCompleted 
                                                            ? `bg-${student.color}-500 border-${student.color}-500 text-white shadow-md` 
                                                            : `border-gray-300 hover:border-${student.color}-400 hover:bg-${student.color}-50`
                                                    }">
                                                ${isCompleted ? '<i class="fas fa-check text-xs"></i>' : ''}
                                            </button>
                                        </td>
                                    `;
                                }).join('')}
                                <td class="px-4 py-3 text-center">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        completionRate >= 80 ? 'bg-green-100 text-green-800' :
                                        completionRate >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }">
                                        ${completionRate}%
                                    </span>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    }

    /**
     * 숙제 체크 정보 가져오기
     */
    getHomeworkCheck(studentId, date) {
        return this.homeworkChecks.find(check => 
            check.studentId === studentId && 
            check.date === date && 
            check.teacher === this.currentTeacher
        );
    }

    /**
     * 숙제 완료 토글
     */
    toggleHomework(studentId, date) {
        const existingCheck = this.getHomeworkCheck(studentId, date);
        
        if (existingCheck) {
            existingCheck.completed = !existingCheck.completed;
            existingCheck.updatedAt = new Date().toISOString();
        } else {
            this.homeworkChecks.push({
                id: Date.now().toString(),
                studentId: studentId,
                date: date,
                completed: true,
                teacher: this.currentTeacher,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }

        this.saveData();
        this.renderHomeworkTable();
        this.updateStatistics();
    }

    /**
     * 선생님 변경 처리
     */
    handleTeacherChange(e) {
        this.currentTeacher = e.target.value;
        this.renderHomeworkTable();
        this.updateStatistics();
    }

    /**
     * 통계 업데이트
     */
    updateStatistics() {
        this.updateAchievementCard();
        this.updateCharts();
    }

    /**
     * 달성 카드 업데이트
     */
    updateAchievementCard() {
        const totalStudents = this.students.length;
        if (totalStudents === 0) {
            document.getElementById('achievement-percentage').textContent = '0%';
            document.getElementById('achievement-emoji').textContent = '🎯';
            document.getElementById('achievement-status').textContent = '학생을 추가해주세요!';
            return;
        }

        const weekDates = this.getWeekDates(this.currentWeekStart);
        let totalCompletions = 0;
        let totalPossible = totalStudents * weekDates.length;

        this.students.forEach(student => {
            weekDates.forEach(date => {
                const check = this.getHomeworkCheck(student.id, date);
                if (check && check.completed) {
                    totalCompletions++;
                }
            });
        });

        const overallRate = totalPossible > 0 ? Math.round((totalCompletions / totalPossible) * 100) : 0;
        
        document.getElementById('achievement-percentage').textContent = `${overallRate}%`;
        
        let emoji, status;
        if (overallRate >= 80) {
            emoji = '🎉';
            status = '축하합니다! 간식 파티 달성! 🍕🧁';
        } else if (overallRate >= 60) {
            emoji = '💪';
            status = '좋은 성과입니다! 조금만 더 화이팅!';
        } else {
            emoji = '🎯';
            status = '목표까지 더 노력해보세요!';
        }

        document.getElementById('achievement-emoji').textContent = emoji;
        document.getElementById('achievement-status').textContent = status;
    }

    /**
     * 차트 업데이트
     */
    updateCharts() {
        this.updateStudentChart();
        this.updateDailyChart();
    }

    /**
     * 학생별 차트 업데이트
     */
    updateStudentChart() {
        const ctx = document.getElementById('studentChart').getContext('2d');
        
        if (this.studentChart) {
            this.studentChart.destroy();
        }

        if (this.students.length === 0) {
            return;
        }

        const data = this.students.map(student => ({
            name: student.name,
            rate: this.getStudentCompletionRate(student.id)
        }));

        this.studentChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.map(d => d.name),
                datasets: [{
                    data: data.map(d => d.rate),
                    backgroundColor: [
                        '#3B82F6', '#10B981', '#8B5CF6', '#EF4444',
                        '#F59E0B', '#EC4899', '#6366F1', '#6B7280'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    /**
     * 일별 차트 업데이트
     */
    updateDailyChart() {
        const ctx = document.getElementById('dailyChart').getContext('2d');
        
        if (this.dailyChart) {
            this.dailyChart.destroy();
        }

        if (this.students.length === 0) {
            return;
        }

        const weekDates = this.getWeekDates(this.currentWeekStart);
        const dayNames = ['월요일', '화요일', '수요일', '목요일', '금요일'];

        const completionData = weekDates.map(date => {
            const completed = this.homeworkChecks.filter(check => 
                check.date === date && 
                check.completed && 
                check.teacher === this.currentTeacher
            ).length;
            return Math.round((completed / this.students.length) * 100);
        });

        this.dailyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: dayNames,
                datasets: [{
                    label: '일별 완료율 (%)',
                    data: completionData,
                    borderColor: '#3B82F6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#3B82F6',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    /**
     * 클래스 관리 모달 표시
     */
    showClassManagement() {
        document.getElementById('class-management-modal').classList.remove('hidden');
        this.renderClassesList();
    }

    /**
     * 클래스 관리 모달 숨기기
     */
    hideClassManagement() {
        document.getElementById('class-management-modal').classList.add('hidden');
        document.getElementById('new-class-form').reset();
    }

    /**
     * 새 클래스 추가 처리
     */
    handleAddClass(e) {
        e.preventDefault();
        
        const name = document.getElementById('new-class-name').value.trim();
        const schedule = document.getElementById('new-class-schedule').value.trim();
        const description = document.getElementById('new-class-description').value.trim();
        const teacher = document.getElementById('new-class-teacher').value.trim();

        if (!name) {
            alert('반 이름을 입력해주세요.');
            return;
        }

        // 중복 이름 체크
        if (this.classes.some(cls => cls.name === name)) {
            alert('이미 존재하는 반 이름입니다.');
            return;
        }

        const newClass = {
            id: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
            name: name,
            schedule: schedule || '시간 미정',
            description: description || '',
            teacher: teacher || 'Erica T'
        };

        this.classes.push(newClass);
        this.saveData();
        this.updateClassSelector();
        this.renderClassesList();
        document.getElementById('new-class-form').reset();
    }

    /**
     * 클래스 변경 처리
     */
    handleClassChange(e) {
        const newClassId = e.target.value;
        const newClass = this.classes.find(c => c.id === newClassId);
        
        if (newClass) {
            this.currentClass = newClass;
            this.currentTeacher = newClass.teacher || 'Erica T'; // 반의 선생님으로 설정
            this.loadClassData();
            this.updateClassInfo();
            this.updateTeacherSelector();
            this.saveData();
            
            // 현재 탭 다시 렌더링
            const activeTab = document.querySelector('.tab-button.active').id.replace('tab-', '');
            this.showTab(activeTab);
        }
    }

    /**
     * 클래스 목록 렌더링
     */
    renderClassesList() {
        const container = document.getElementById('classes-list');
        
        container.innerHTML = this.classes.map(cls => {
            // 임시로 현재 클래스 데이터를 저장
            const originalClass = this.currentClass;
            const originalStudents = this.students;
            const originalChecks = this.homeworkChecks;
            
            // 해당 클래스의 데이터 로드
            this.currentClass = cls;
            this.loadClassData();
            
            const studentCount = this.students.length;
            const completionRate = this.getOverallCompletionRate();
            
            // 원래 데이터 복원
            this.currentClass = originalClass;
            this.students = originalStudents;
            this.homeworkChecks = originalChecks;
            
            return `
                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-md border">
                    <div class="flex-1">
                        <h5 class="font-medium text-gray-900">${cls.name}</h5>
                        <p class="text-sm text-gray-600">${cls.schedule}</p>
                        ${cls.description ? `<p class="text-xs text-gray-500">${cls.description}</p>` : ''}
                        <div class="flex items-center gap-4 mt-2">
                            <span class="text-xs text-gray-500">
                                <i class="fas fa-users mr-1"></i>학생 ${studentCount}명
                            </span>
                            <span class="text-xs text-gray-500">
                                <i class="fas fa-chart-line mr-1"></i>완료율 ${completionRate}%
                            </span>
                            <span class="text-xs text-gray-500">
                                <i class="fas fa-chalkboard-teacher mr-1"></i>${cls.teacher || 'Erica T'}
                            </span>
                        </div>
                    </div>
                    <div class="flex items-center space-x-2">
                        ${cls.id === this.currentClass.id ? 
                            '<span class="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-full font-medium">현재 반</span>' : 
                            `<button onclick="homeworkSystem.switchToClass('${cls.id}')" class="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded-full hover:bg-gray-300 transition-colors">선택</button>`
                        }
                        ${this.classes.length > 1 ? 
                            `<button onclick="homeworkSystem.deleteClass('${cls.id}')" class="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors" title="반 삭제">
                                <i class="fas fa-trash text-sm"></i>
                            </button>` : ''
                        }
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * 클래스 전환
     */
    switchToClass(classId) {
        const cls = this.classes.find(c => c.id === classId);
        if (cls) {
            this.currentClass = cls;
            this.currentTeacher = cls.teacher || 'Erica T'; // 반의 선생님으로 설정
            this.loadClassData();
            this.updateClassInfo();
            this.updateClassSelector();
            this.updateTeacherSelector();
            this.saveData();
            this.hideClassManagement();
            
            // 현재 탭 다시 렌더링
            const activeTab = document.querySelector('.tab-button.active').id.replace('tab-', '');
            this.showTab(activeTab);
        }
    }

    /**
     * 클래스 삭제
     */
    deleteClass(classId) {
        if (this.classes.length <= 1) {
            alert('최소 하나의 반은 있어야 합니다.');
            return;
        }

        const cls = this.classes.find(c => c.id === classId);
        if (!cls) return;

        if (confirm(`"${cls.name}" 반을 삭제하시겠습니까?\n이 반의 모든 학생과 숙제 기록이 삭제됩니다.`)) {
            // 로컬 스토리지에서 해당 클래스 데이터 삭제
            localStorage.removeItem(`homework_students_${classId}`);
            localStorage.removeItem(`homework_checks_${classId}`);

            // 클래스 목록에서 제거
            this.classes = this.classes.filter(c => c.id !== classId);

            // 현재 클래스가 삭제된 경우 첫 번째 클래스로 전환
            if (this.currentClass.id === classId) {
                this.currentClass = this.classes[0];
                this.loadClassData();
                this.updateClassInfo();
                this.updateClassSelector();
                
                // 현재 탭 다시 렌더링
                const activeTab = document.querySelector('.tab-button.active').id.replace('tab-', '');
                this.showTab(activeTab);
            }

            this.saveData();
            this.renderClassesList();
        }
    }
}

// 전역 변수로 시스템 인스턴스 생성
let homeworkSystem;

// DOM이 로드되면 시스템 초기화
document.addEventListener('DOMContentLoaded', function() {
    homeworkSystem = new HomeworkCheckSystem();
});