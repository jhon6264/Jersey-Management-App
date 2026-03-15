import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import React, { useMemo, useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Colors } from "@/constants/theme";
import { Player, usePlayers } from "@/context/PlayerContext";

export default function PaidListScreen() {
  const { players, deletePlayer, isLoaded } = usePlayers();
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const paidPlayers = players.filter((player) => player.balance === 0);

  const totalCollected = useMemo(() => {
    return players.reduce((sum, player) => sum + player.totalPaid, 0);
  }, [players]);

  const openDeleteModal = (player: Player) => {
    setSelectedPlayer(player);
    setDeleteModalVisible(true);
  };

  const closeDeleteModal = () => {
    setSelectedPlayer(null);
    setDeleteModalVisible(false);
  };

  const handleConfirmDelete = () => {
    if (!selectedPlayer) return;
    deletePlayer(selectedPlayer.id);
    closeDeleteModal();
  };

  if (!isLoaded) {
    return (
      <View style={styles.container}>
        <View style={styles.topCard}>
          <Text style={styles.topCardLabel}>Total Collected</Text>
          <Text style={styles.topCardAmount}>₱0</Text>
          <Text style={styles.topCardSubtext}>Loading paid players...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topCard}>
        <Text style={styles.topCardLabel}>Total Collected</Text>
        <Text style={styles.topCardAmount}>₱{totalCollected}</Text>
        <Text style={styles.topCardSubtext}>
          {paidPlayers.length} player{paidPlayers.length !== 1 ? "s" : ""} fully
          paid
        </Text>
      </View>

      <FlatList
        data={paidPlayers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          paidPlayers.length === 0 && styles.emptyListContent,
        ]}
        renderItem={({ item }) => (
          <View style={styles.paidCard}>
            <View style={styles.leftContent}>
              <Text style={styles.playerName}>{item.name}</Text>
              <Text style={styles.playerNumber}>
                Jersey #{item.jerseyNumber}
              </Text>

              <View style={styles.selectionRow}>
                {item.hasJerseyUp ? (
                  <View style={styles.selectionChip}>
                    <Ionicons
                      name="shirt-outline"
                      size={14}
                      color={Colors.black900}
                    />
                    <Text style={styles.selectionChipText}>UP</Text>
                  </View>
                ) : null}

                {item.hasJerseyDown ? (
                  <View style={styles.selectionChip}>
                    <MaterialCommunityIcons
                      name="shoe-ballet"
                      size={14}
                      color={Colors.black900}
                    />
                    <Text style={styles.selectionChipText}>DOWN</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.rightContent}>
              <View style={styles.paidBadge}>
                <Text style={styles.paidBadgeText}>PAID</Text>
              </View>

              <Pressable
                style={styles.deleteIconButton}
                onPress={() => openDeleteModal(item)}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={Colors.danger}
                />
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No fully paid players yet</Text>
            <Text style={styles.emptyText}>
              Players who complete their payment will appear here.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <BlurView intensity={35} tint="light" style={StyleSheet.absoluteFill} />

        <View style={styles.modalContainer}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete Player</Text>
            <Text style={styles.deleteMessage}>
              Are you sure you want to delete{" "}
              <Text style={styles.deleteName}>
                {selectedPlayer?.name ?? "this player"}
              </Text>
              ?
            </Text>

            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={closeDeleteModal}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.deleteButton}
                onPress={handleConfirmDelete}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
    gap: 16,
  },

  topCard: {
    backgroundColor: Colors.black900,
    borderRadius: 18,
    padding: 18,
  },

  topCardLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.black200,
    marginBottom: 6,
  },

  topCardAmount: {
    fontSize: 30,
    fontWeight: "800",
    color: Colors.background,
    marginBottom: 4,
  },

  topCardSubtext: {
    fontSize: 13,
    color: Colors.black300,
  },

  listContent: {
    paddingBottom: 24,
    gap: 12,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  emptyState: {
    minHeight: 240,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 6,
    textAlign: "center",
  },

  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },

  paidCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  leftContent: {
    flex: 1,
    paddingRight: 12,
  },

  playerName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 2,
  },

  playerNumber: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  selectionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },

  selectionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  selectionChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.black900,
  },

  rightContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  paidBadge: {
    backgroundColor: Colors.successLight,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },

  paidBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.success,
  },

  deleteIconButton: {
    padding: 4,
  },

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },

  modalCard: {
    backgroundColor: Colors.background,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.black900,
    marginBottom: 14,
  },

  deleteMessage: {
    fontSize: 15,
    color: Colors.black700,
    marginBottom: 20,
    lineHeight: 22,
  },

  deleteName: {
    fontWeight: "700",
    color: Colors.black900,
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },

  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.background,
  },

  cancelButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.black700,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: Colors.danger,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  deleteButtonText: {
    color: Colors.background,
    fontSize: 15,
    fontWeight: "700",
  },
});
