import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
    Easing,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import PlayerCard from "@/components/PlayerCard";
import ToPaySummaryCard from "@/components/ToPaySummaryCard";
import { Colors } from "@/constants/theme";
import { Player, usePlayers } from "@/context/PlayerContext";

const SHEET_TRANSLATE_START = 520;
const SHEET_ANIMATION_DURATION = 260;

export default function ToPayScreen() {
  const { players, addPlayer, addPayment, deletePlayer, editPlayer } =
    usePlayers();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [depositModalVisible, setDepositModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const [playerName, setPlayerName] = useState("");
  const [jerseyNumber, setJerseyNumber] = useState("");
  const [jerseyUp, setJerseyUp] = useState(false);
  const [jerseyDown, setJerseyDown] = useState(false);
  const [deposit, setDeposit] = useState("");

  const [editName, setEditName] = useState("");
  const [editJerseyNumber, setEditJerseyNumber] = useState("");
  const [editDeposit, setEditDeposit] = useState("");

  const [depositAmount, setDepositAmount] = useState("");

  const addSheetTranslateY = useRef(
    new Animated.Value(SHEET_TRANSLATE_START),
  ).current;
  const editSheetTranslateY = useRef(
    new Animated.Value(SHEET_TRANSLATE_START),
  ).current;
  const depositSheetTranslateY = useRef(
    new Animated.Value(SHEET_TRANSLATE_START),
  ).current;
  const deleteSheetTranslateY = useRef(
    new Animated.Value(SHEET_TRANSLATE_START),
  ).current;

  const toPayPlayers = players.filter((player) => player.balance > 0);

  const totalRemaining = useMemo(() => {
    return toPayPlayers.reduce((sum, player) => sum + player.balance, 0);
  }, [toPayPlayers]);

  const summaryPlayers = toPayPlayers.map((player) => ({
    id: player.id,
    name: player.name,
    remainingBalance: player.balance,
  }));

  const totalAmount = useMemo(() => {
    let total = 0;
    if (jerseyUp) total += 320;
    if (jerseyDown) total += 320;
    return total;
  }, [jerseyUp, jerseyDown]);

  const depositNumber = useMemo(() => {
    const parsed = Number(deposit);
    if (Number.isNaN(parsed) || parsed < 0) return 0;
    return parsed;
  }, [deposit]);

  const remainingBalance = Math.max(totalAmount - depositNumber, 0);

  const editDepositNumber = useMemo(() => {
    const parsed = Number(editDeposit);
    if (Number.isNaN(parsed) || parsed < 0) return 0;
    return parsed;
  }, [editDeposit]);

  const depositAmountNumber = useMemo(() => {
    const parsed = Number(depositAmount);
    if (Number.isNaN(parsed) || parsed < 0) return 0;
    return parsed;
  }, [depositAmount]);

  const animateSheetIn = (animatedValue: Animated.Value) => {
    animatedValue.setValue(SHEET_TRANSLATE_START);

    Animated.timing(animatedValue, {
      toValue: 0,
      duration: SHEET_ANIMATION_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const animateSheetOut = (
    animatedValue: Animated.Value,
    onFinish: () => void,
  ) => {
    Animated.timing(animatedValue, {
      toValue: SHEET_TRANSLATE_START,
      duration: SHEET_ANIMATION_DURATION,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        onFinish();
      }
    });
  };

  useEffect(() => {
    if (addModalVisible) {
      animateSheetIn(addSheetTranslateY);
    }
  }, [addModalVisible, addSheetTranslateY]);

  useEffect(() => {
    if (editModalVisible) {
      animateSheetIn(editSheetTranslateY);
    }
  }, [editModalVisible, editSheetTranslateY]);

  useEffect(() => {
    if (depositModalVisible) {
      animateSheetIn(depositSheetTranslateY);
    }
  }, [depositModalVisible, depositSheetTranslateY]);

  useEffect(() => {
    if (deleteModalVisible) {
      animateSheetIn(deleteSheetTranslateY);
    }
  }, [deleteModalVisible, deleteSheetTranslateY]);

  const resetAddForm = () => {
    setPlayerName("");
    setJerseyNumber("");
    setJerseyUp(false);
    setJerseyDown(false);
    setDeposit("");
  };

  const openAddModal = () => {
    setAddModalVisible(true);
  };

  const closeAddModal = () => {
    animateSheetOut(addSheetTranslateY, () => {
      resetAddForm();
      setAddModalVisible(false);
    });
  };

  const handleQuickDeposit = (amount: number) => {
    const current = Number(deposit) || 0;
    setDeposit(String(current + amount));
  };

  const handleQuickAddPayment = (amount: number) => {
    const current = Number(depositAmount) || 0;
    setDepositAmount(String(current + amount));
  };

  const handleAddPlayer = () => {
    const trimmedName = playerName.trim();
    const trimmedJerseyNumber = jerseyNumber.trim();

    if (!trimmedName) return;
    if (!jerseyUp && !jerseyDown) return;
    if (depositNumber > totalAmount) return;

    addPlayer({
      name: trimmedName,
      jerseyNumber: trimmedJerseyNumber,
      deposit: depositNumber,
      totalAmount,
      hasJerseyUp: jerseyUp,
      hasJerseyDown: jerseyDown,
    });

    closeAddModal();
  };

  const openEditModal = (player: Player) => {
    setSelectedPlayer(player);
    setEditName(player.name);
    setEditJerseyNumber(player.jerseyNumber);
    setEditDeposit(String(player.totalPaid));
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    animateSheetOut(editSheetTranslateY, () => {
      setSelectedPlayer(null);
      setEditName("");
      setEditJerseyNumber("");
      setEditDeposit("");
      setEditModalVisible(false);
    });
  };

  const handleSaveEdit = () => {
    if (!selectedPlayer) return;
    if (!editName.trim()) return;
    if (editDepositNumber > selectedPlayer.totalAmount) return;

    editPlayer(
      selectedPlayer.id,
      editName.trim(),
      editJerseyNumber.trim(),
      editDepositNumber,
    );

    closeEditModal();
  };

  const openDepositModal = (player: Player) => {
    setSelectedPlayer(player);
    setDepositAmount("");
    setDepositModalVisible(true);
  };

  const closeDepositModal = () => {
    animateSheetOut(depositSheetTranslateY, () => {
      setSelectedPlayer(null);
      setDepositAmount("");
      setDepositModalVisible(false);
    });
  };

  const handleSubmitDeposit = () => {
    if (!selectedPlayer) return;
    if (depositAmountNumber <= 0) return;

    addPayment(selectedPlayer.id, depositAmountNumber);
    closeDepositModal();
  };

  const openDeleteModal = (player: Player) => {
    setSelectedPlayer(player);
    setDeleteModalVisible(true);
  };

  const closeDeleteModal = () => {
    animateSheetOut(deleteSheetTranslateY, () => {
      setSelectedPlayer(null);
      setDeleteModalVisible(false);
    });
  };

  const handleConfirmDelete = () => {
    if (!selectedPlayer) return;

    deletePlayer(selectedPlayer.id);
    closeDeleteModal();
  };

  return (
    <View style={styles.container}>
      <ToPaySummaryCard
        totalRemaining={totalRemaining}
        players={summaryPlayers}
      />

      <Pressable style={styles.addButton} onPress={openAddModal}>
        <Text style={styles.addButtonText}>+ Add Player</Text>
      </Pressable>

      <FlatList
        data={toPayPlayers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          toPayPlayers.length === 0 && styles.emptyListContent,
        ]}
        renderItem={({ item }) => (
          <PlayerCard
            id={item.id}
            name={item.name}
            jerseyNumber={item.jerseyNumber}
            totalPaid={item.totalPaid}
            balance={item.balance}
            hasJerseyUp={item.hasJerseyUp}
            hasJerseyDown={item.hasJerseyDown}
            onEdit={() => openEditModal(item)}
            onDeposit={() => openDepositModal(item)}
            onDelete={() => openDeleteModal(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No players yet</Text>
            <Text style={styles.emptyText}>
              Tap Add Player to start tracking payments.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={addModalVisible}
        transparent
        animationType="none"
        onRequestClose={closeAddModal}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          style={styles.sheetRoot}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.sheetWrapper}>
            <Animated.View
              style={[
                styles.sheetCard,
                { transform: [{ translateY: addSheetTranslateY }] },
              ]}
            >
              <View style={styles.sheetHandle} />

              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.sheetScrollContent}
              >
                <Text style={styles.modalTitle}>Add Player</Text>

                <Text style={styles.label}>Player</Text>
                <View style={styles.playerRow}>
                  <TextInput
                    style={styles.nameInput}
                    placeholder="Player name"
                    placeholderTextColor={Colors.black400}
                    value={playerName}
                    onChangeText={setPlayerName}
                    returnKeyType="next"
                  />

                  <TextInput
                    style={styles.jerseyInput}
                    placeholder="Jersey #"
                    placeholderTextColor={Colors.black400}
                    value={jerseyNumber}
                    onChangeText={setJerseyNumber}
                    keyboardType="numeric"
                    returnKeyType="done"
                  />
                </View>

                <Text style={styles.label}>Select Item</Text>
                <View style={styles.selectionRow}>
                  <Pressable
                    style={[
                      styles.selectionButton,
                      jerseyUp && styles.selectionButtonActive,
                    ]}
                    onPress={() => setJerseyUp((prev) => !prev)}
                  >
                    <Ionicons
                      name="shirt-outline"
                      size={22}
                      color={Colors.black900}
                    />
                    <Text style={styles.selectionText}>Jersey UP</Text>
                    <Text style={styles.selectionPrice}>₱320</Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.selectionButton,
                      jerseyDown && styles.selectionButtonActive,
                    ]}
                    onPress={() => setJerseyDown((prev) => !prev)}
                  >
                    <MaterialCommunityIcons
                      name="shoe-ballet"
                      size={22}
                      color={Colors.black900}
                    />
                    <Text style={styles.selectionText}>Jersey Down</Text>
                    <Text style={styles.selectionPrice}>₱320</Text>
                  </Pressable>
                </View>

                <View style={styles.amountBox}>
                  <Text style={styles.amountLabel}>Total Amount</Text>
                  <Text style={styles.amountValue}>₱{totalAmount}</Text>
                </View>

                <Text style={styles.label}>First Deposit</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="Enter first deposit"
                  placeholderTextColor={Colors.black400}
                  value={deposit}
                  onChangeText={setDeposit}
                  returnKeyType="done"
                />

                <View style={styles.quickButtonRow}>
                  <Pressable
                    style={styles.quickButton}
                    onPress={() => handleQuickDeposit(50)}
                  >
                    <Text style={styles.quickButtonText}>50</Text>
                  </Pressable>

                  <Pressable
                    style={styles.quickButton}
                    onPress={() => handleQuickDeposit(100)}
                  >
                    <Text style={styles.quickButtonText}>100</Text>
                  </Pressable>

                  <Pressable
                    style={styles.quickButton}
                    onPress={() => handleQuickDeposit(150)}
                  >
                    <Text style={styles.quickButtonText}>150</Text>
                  </Pressable>
                </View>

                <View style={styles.amountBox}>
                  <Text style={styles.amountLabel}>Remaining Balance</Text>
                  <Text style={styles.amountValue}>₱{remainingBalance}</Text>
                </View>

                {depositNumber > totalAmount && totalAmount > 0 ? (
                  <Text style={styles.errorText}>
                    Deposit cannot be greater than the total amount.
                  </Text>
                ) : null}
              </ScrollView>

              <View style={styles.sheetFooter}>
                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.cancelButton}
                    onPress={closeAddModal}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>

                  <Pressable
                    style={styles.saveButton}
                    onPress={handleAddPlayer}
                  >
                    <Text style={styles.saveButtonText}>Add Player</Text>
                  </Pressable>
                </View>
              </View>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={editModalVisible}
        transparent
        animationType="none"
        onRequestClose={closeEditModal}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          style={styles.sheetRoot}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.sheetWrapper}>
            <Animated.View
              style={[
                styles.sheetCard,
                { transform: [{ translateY: editSheetTranslateY }] },
              ]}
            >
              <View style={styles.sheetHandle} />

              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.sheetScrollContent}
              >
                <Text style={styles.modalTitle}>Edit Player</Text>

                <Text style={styles.label}>Player</Text>
                <View style={styles.playerRow}>
                  <TextInput
                    style={styles.nameInput}
                    placeholder="Player name"
                    placeholderTextColor={Colors.black400}
                    value={editName}
                    onChangeText={setEditName}
                    returnKeyType="next"
                  />

                  <TextInput
                    style={styles.jerseyInput}
                    placeholder="Jersey #"
                    placeholderTextColor={Colors.black400}
                    value={editJerseyNumber}
                    onChangeText={setEditJerseyNumber}
                    keyboardType="numeric"
                    returnKeyType="done"
                  />
                </View>

                <Text style={styles.label}>Amount Deposited</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="Enter deposited amount"
                  placeholderTextColor={Colors.black400}
                  value={editDeposit}
                  onChangeText={setEditDeposit}
                  returnKeyType="done"
                />

                {selectedPlayer &&
                editDepositNumber > selectedPlayer.totalAmount ? (
                  <Text style={styles.errorText}>
                    Deposit cannot be greater than total amount.
                  </Text>
                ) : null}
              </ScrollView>

              <View style={styles.sheetFooter}>
                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.cancelButton}
                    onPress={closeEditModal}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>

                  <Pressable style={styles.saveButton} onPress={handleSaveEdit}>
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  </Pressable>
                </View>
              </View>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={depositModalVisible}
        transparent
        animationType="none"
        onRequestClose={closeDepositModal}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          style={styles.sheetRoot}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.sheetWrapper}>
            <Animated.View
              style={[
                styles.sheetCard,
                { transform: [{ translateY: depositSheetTranslateY }] },
              ]}
            >
              <View style={styles.sheetHandle} />

              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.sheetScrollContent}
              >
                <Text style={styles.modalTitle}>Add Deposit</Text>

                <Text style={styles.depositPlayerName}>
                  {selectedPlayer?.name ?? ""}
                </Text>

                <View style={styles.amountBox}>
                  <Text style={styles.amountLabel}>Current Balance</Text>
                  <Text style={styles.amountValue}>
                    ₱{selectedPlayer?.balance ?? 0}
                  </Text>
                </View>

                <Text style={styles.label}>Deposit Amount</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="Enter deposit amount"
                  placeholderTextColor={Colors.black400}
                  value={depositAmount}
                  onChangeText={setDepositAmount}
                  returnKeyType="done"
                />

                <View style={styles.quickButtonRow}>
                  <Pressable
                    style={styles.quickButton}
                    onPress={() => handleQuickAddPayment(50)}
                  >
                    <Text style={styles.quickButtonText}>50</Text>
                  </Pressable>

                  <Pressable
                    style={styles.quickButton}
                    onPress={() => handleQuickAddPayment(100)}
                  >
                    <Text style={styles.quickButtonText}>100</Text>
                  </Pressable>

                  <Pressable
                    style={styles.quickButton}
                    onPress={() => handleQuickAddPayment(150)}
                  >
                    <Text style={styles.quickButtonText}>150</Text>
                  </Pressable>

                  <Pressable
                    style={styles.quickButton}
                    onPress={() => handleQuickAddPayment(320)}
                  >
                    <Text style={styles.quickButtonText}>320</Text>
                  </Pressable>
                </View>
              </ScrollView>

              <View style={styles.sheetFooter}>
                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.cancelButton}
                    onPress={closeDepositModal}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>

                  <Pressable
                    style={styles.saveButton}
                    onPress={handleSubmitDeposit}
                  >
                    <Text style={styles.saveButtonText}>Save Deposit</Text>
                  </Pressable>
                </View>
              </View>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="none"
        onRequestClose={closeDeleteModal}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          style={styles.sheetRoot}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.sheetWrapper}>
            <Animated.View
              style={[
                styles.sheetCard,
                styles.deleteSheetCard,
                { transform: [{ translateY: deleteSheetTranslateY }] },
              ]}
            >
              <View style={styles.sheetHandle} />

              <View style={styles.sheetStaticContent}>
                <Text style={styles.modalTitle}>Delete Player</Text>

                <Text style={styles.deleteMessage}>
                  Are you sure you want to delete{" "}
                  <Text style={styles.deleteName}>
                    {selectedPlayer?.name ?? "this player"}
                  </Text>
                  ?
                </Text>
              </View>

              <View style={styles.sheetFooter}>
                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.cancelButton}
                    onPress={closeDeleteModal}
                  >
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
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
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

  addButton: {
    backgroundColor: Colors.black900,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  addButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: "700",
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
  },

  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },

  sheetRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },

  sheetWrapper: {
    justifyContent: "flex-end",
    paddingHorizontal: 12,
    paddingBottom: 10,
  },

  sheetCard: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    maxHeight: "88%",
  },

  deleteSheetCard: {
    maxHeight: undefined,
  },

  sheetHandle: {
    width: 48,
    height: 5,
    borderRadius: 999,
    backgroundColor: Colors.black300,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 6,
  },

  sheetScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 12,
  },

  sheetStaticContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 8,
  },

  sheetFooter: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: Colors.background,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.black900,
    marginBottom: 14,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.black700,
    marginBottom: 8,
  },

  playerRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },

  nameInput: {
    flex: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.black900,
    backgroundColor: Colors.background,
  },

  jerseyInput: {
    flex: 2,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 12,
    fontSize: 16,
    textAlign: "center",
    color: Colors.black900,
    backgroundColor: Colors.background,
  },

  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.black900,
    marginBottom: 14,
    backgroundColor: Colors.background,
  },

  selectionRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },

  selectionButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.card,
  },

  selectionButtonActive: {
    backgroundColor: Colors.successLight,
    borderColor: Colors.success,
  },

  selectionText: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "700",
    color: Colors.black900,
  },

  selectionPrice: {
    marginTop: 4,
    fontSize: 13,
    color: Colors.textSecondary,
  },

  amountBox: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  amountLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },

  amountValue: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.black900,
  },

  quickButtonRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },

  quickButton: {
    flex: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  quickButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.black900,
  },

  errorText: {
    fontSize: 13,
    color: Colors.danger,
    marginBottom: 4,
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

  saveButton: {
    flex: 1,
    backgroundColor: Colors.black900,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  saveButtonText: {
    color: Colors.background,
    fontSize: 15,
    fontWeight: "700",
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

  depositPlayerName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.black900,
    marginBottom: 12,
  },

  deleteMessage: {
    fontSize: 15,
    color: Colors.black700,
    marginBottom: 8,
    lineHeight: 22,
  },

  deleteName: {
    fontWeight: "700",
    color: Colors.black900,
  },
});
