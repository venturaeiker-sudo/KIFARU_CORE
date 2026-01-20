import { db } from './firebase';
import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import { INITIAL_LEADS, INITIAL_AGENTS, NEURAL_NODES, INITIAL_MEMORANDUMS } from './constants';

const seedDatabase = async () => {
    console.log('Iniciando carga de datos en Firebase...');
    try {
        const batch = writeBatch(db);

        // Seed Leads
        INITIAL_LEADS.forEach((lead) => {
            const leadRef = doc(db, 'leads', lead.id);
            batch.set(leadRef, lead);
        });

        // Seed Agents
        INITIAL_AGENTS.forEach((agent) => {
            const agentRef = doc(db, 'agents', agent.id);
            batch.set(agentRef, agent);
        });

        // Seed Neural Nodes
        NEURAL_NODES.forEach((node) => {
            const nodeRef = doc(db, 'neural_nodes', node.id);
            batch.set(nodeRef, node);
        });

        // Seed Memorandums
        INITIAL_MEMORANDUMS.forEach((memo) => {
            const memoRef = doc(db, 'memorandums', memo.id);
            batch.set(memoRef, memo);
        });

        await batch.commit();
        console.log('¡Base de datos cargada con éxito!');
        process.exit(0);
    } catch (error) {
        console.error('Error al cargar la base de datos:', error);
        process.exit(1);
    }
};

seedDatabase();
