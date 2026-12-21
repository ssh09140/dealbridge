/** @typedef {{roomId: number, counterpartyBusinessId: number, lastMessage: string, updatedAt: string}} ChatRoom */
/** @typedef {{id: number, roomId: number, senderBusinessId: number, content: string, createdAt: string}} ChatMessage */

export function mergeMessages(...groups) {
  return [...new Map(groups.flat().map(message => [String(message.id), message])).values()]
    .sort((a, b) => Number(a.id) - Number(b.id));
}
