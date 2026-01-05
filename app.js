// Pottery stages in order
const STAGES = [
    { id: 'wet', name: 'Wet', class: 'wet' },
    { id: 'ready-to-trim', name: 'Ready to Trim', class: 'ready-to-trim' },
    { id: 'bisque-ready', name: 'Bisque Ready', class: 'bisque-ready' },
    { id: 'glaze-ready', name: 'Glaze Ready', class: 'glaze-ready' },
    { id: 'done', name: 'Done', class: 'done' }
];

// State management
let pieces = [];
let editingPieceId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadPieces();
    renderStages();
    setupEventListeners();
    setDefaultDate();
});

// Load pieces from localStorage
function loadPieces() {
    const saved = localStorage.getItem('potteryPieces');
    if (saved) {
        pieces = JSON.parse(saved);
    }
}

// Save pieces to localStorage
function savePieces() {
    localStorage.setItem('potteryPieces', JSON.stringify(pieces));
}

// Set default date to today
function setDefaultDate() {
    const dateInput = document.getElementById('pieceDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }
}

// Setup event listeners
function setupEventListeners() {
    const addBtn = document.getElementById('addPieceBtn');
    const modal = document.getElementById('pieceModal');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const form = document.getElementById('pieceForm');

    addBtn.addEventListener('click', () => {
        editingPieceId = null;
        document.getElementById('modalTitle').textContent = 'Add New Pottery Piece';
        form.reset();
        setDefaultDate();
        modal.style.display = 'block';
    });

    closeModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    cancelBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    form.addEventListener('submit', handleFormSubmit);
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('pieceName').value;
    const description = document.getElementById('pieceDescription').value;
    const date = document.getElementById('pieceDate').value;

    if (editingPieceId !== null) {
        // Update existing piece
        const piece = pieces.find(p => p.id === editingPieceId);
        if (piece) {
            piece.name = name;
            piece.description = description;
            piece.dateStarted = date;
        }
    } else {
        // Create new piece
        const newPiece = {
            id: Date.now().toString(),
            name: name,
            description: description,
            dateStarted: date,
            stage: 'wet' // Always start at 'wet' stage
        };
        pieces.push(newPiece);
    }

    savePieces();
    renderStages();
    document.getElementById('pieceModal').style.display = 'none';
}

// Render all stages
function renderStages() {
    const container = document.getElementById('stagesContainer');
    container.innerHTML = '';

    STAGES.forEach(stage => {
        const stageColumn = createStageColumn(stage);
        container.appendChild(stageColumn);
    });
}

// Create a stage column
function createStageColumn(stage) {
    const column = document.createElement('div');
    column.className = 'stage-column';

    const header = document.createElement('div');
    header.className = `stage-header ${stage.class}`;
    header.textContent = stage.name;
    column.appendChild(header);

    const piecesList = document.createElement('div');
    piecesList.className = 'pieces-list';

    const stagePieces = pieces.filter(p => p.stage === stage.id);
    
    if (stagePieces.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.textContent = 'No pieces in this stage';
        piecesList.appendChild(emptyState);
    } else {
        stagePieces.forEach(piece => {
            const card = createPieceCard(piece, stage);
            piecesList.appendChild(card);
        });
    }

    column.appendChild(piecesList);
    return column;
}

// Create a piece card
function createPieceCard(piece, currentStage) {
    const card = document.createElement('div');
    card.className = `piece-card ${currentStage.class}`;

    const name = document.createElement('div');
    name.className = 'piece-name';
    name.textContent = piece.name;
    card.appendChild(name);

    if (piece.description) {
        const description = document.createElement('div');
        description.className = 'piece-description';
        description.textContent = piece.description;
        card.appendChild(description);
    }

    const meta = document.createElement('div');
    meta.className = 'piece-meta';
    const date = new Date(piece.dateStarted).toLocaleDateString();
    meta.innerHTML = `<span>Started: ${date}</span>`;
    card.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'piece-actions';

    // Previous stage button
    const currentStageIndex = STAGES.findIndex(s => s.id === currentStage.id);
    if (currentStageIndex > 0) {
        const prevBtn = document.createElement('button');
        prevBtn.className = 'btn-move prev';
        prevBtn.textContent = '← Previous';
        prevBtn.onclick = () => movePiece(piece.id, STAGES[currentStageIndex - 1].id);
        actions.appendChild(prevBtn);
    }

    // Next stage button
    if (currentStageIndex < STAGES.length - 1) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn-move next';
        nextBtn.textContent = 'Next →';
        nextBtn.onclick = () => movePiece(piece.id, STAGES[currentStageIndex + 1].id);
        actions.appendChild(nextBtn);
    }

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = () => deletePiece(piece.id);
    actions.appendChild(deleteBtn);

    card.appendChild(actions);
    return card;
}

// Move piece to a different stage
function movePiece(pieceId, newStageId) {
    const piece = pieces.find(p => p.id === pieceId);
    if (piece) {
        piece.stage = newStageId;
        savePieces();
        renderStages();
    }
}

// Delete a piece
function deletePiece(pieceId) {
    if (confirm('Are you sure you want to delete this piece?')) {
        pieces = pieces.filter(p => p.id !== pieceId);
        savePieces();
        renderStages();
    }
}