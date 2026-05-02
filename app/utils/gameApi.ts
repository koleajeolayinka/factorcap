import { 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  collection, 
  serverTimestamp, 
  updateDoc,
  Timestamp
} from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { db, auth } from '../lib/firebase';

export interface RoomSettings {
  topic: string;
  questionCount: number;
  timerDuration: number;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  correctCount?: number;
  currentAnswer?: boolean | null;
  isCorrect?: boolean | null;
}

export type GameStatus = 'waiting' | 'loading' | 'playing' | 'results';

export interface Question {
  statement: string;
  isFact: boolean;
  explanation?: string;
}

export interface RoomState {
  id: string;
  hostId: string;
  settings: RoomSettings;
  status: GameStatus;
  currentQuestionIndex: number;
  countdownEnd: Timestamp | Date | null;
  questions: Question[];
  players?: Player[];
}

const generateRoomCode = () => {
  return Math.random().toString(36).substring(2, 6).toUpperCase();
};

export async function createRoom(settings: RoomSettings): Promise<{ roomId: string }> {
  // Ensure user is authenticated anonymously
  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }

  const code = generateRoomCode();
  
  await setDoc(doc(db, 'rooms', code), {
    hostId: auth.currentUser!.uid,
    id: code,
    settings,
    status: 'waiting',
    currentQuestionIndex: 0,
    countdownEnd: null,
    questions: [],
    createdAt: serverTimestamp()
  });

  // We do not add the host as a player by default unless they also provide a name
  // To keep it simple, the host joins via the UI if needed, or we just create the room here.
  return { roomId: code };
}

export async function joinRoom(roomId: string, playerName: string): Promise<{ success: boolean; playerId: string }> {
  const code = roomId.toUpperCase();

  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }

  const snapshot = await getDocs(query(collection(db, 'rooms'), where('id', '==', code)));
  if (snapshot.empty) {
    throw new Error('Room not found');
  }

  const playerId = auth.currentUser!.uid;

  await setDoc(doc(db, 'rooms', code, 'players', playerId), {
    id: playerId,
    name: playerName,
    score: 0,
    correctCount: 0,
    currentAnswer: null,
    lastAnswerTime: null,
    isCorrect: null
  });

  return { success: true, playerId };
}

export async function startGame(roomId: string): Promise<{ success: boolean }> {
  const code = roomId.toUpperCase();
  await updateDoc(doc(db, 'rooms', code), { status: 'loading' });
  return { success: true };
}

// We don't need pollRoom anymore since we will use onSnapshot in the UI, 
// but we'll export a stub to prevent build errors if it's still imported somewhere before we update the UI.
export async function pollRoom(_roomId: string): Promise<RoomState> {
  throw new Error("pollRoom is deprecated. Use onSnapshot instead.");
}

