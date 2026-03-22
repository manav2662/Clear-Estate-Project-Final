"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasSameParticipants = exports.getConversationRoomId = void 0;
const normalizeUserIds = (userIds) => [...userIds].sort();
const getConversationRoomId = (propertyId, userIds) => {
    const participants = normalizeUserIds(userIds);
    return `conversation:${propertyId}:${participants.join(":")}`;
};
exports.getConversationRoomId = getConversationRoomId;
const hasSameParticipants = (left, right) => {
    if (left.length !== right.length)
        return false;
    const normalizedLeft = normalizeUserIds(left);
    const normalizedRight = normalizeUserIds(right);
    return normalizedLeft.every((value, index) => value === normalizedRight[index]);
};
exports.hasSameParticipants = hasSameParticipants;
