import { Colors } from "@/constants/theme";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  id: string;
  name: string;
  jerseyNumber: string;
  totalPaid: number;
  balance: number;
  hasJerseyUp: boolean;
  hasJerseyDown: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onDeposit: () => void;
};

export default function PlayerCard({
  name,
  jerseyNumber,
  totalPaid,
  balance,
  hasJerseyUp,
  hasJerseyDown,
  onEdit,
  onDelete,
  onDeposit,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>

          <View style={styles.metaRow}>
            <Text style={styles.jerseyNumber}>#{jerseyNumber || "-"}</Text>

            {hasJerseyUp ? (
              <View style={styles.selectionChip}>
                <Ionicons
                  name="shirt-outline"
                  size={12}
                  color={Colors.black900}
                />
                <Text style={styles.selectionChipText}>UP</Text>
              </View>
            ) : null}

            {hasJerseyDown ? (
              <View style={styles.selectionChip}>
                <MaterialCommunityIcons
                  name="shoe-ballet"
                  size={12}
                  color={Colors.black900}
                />
                <Text style={styles.selectionChipText}>DOWN</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.icons}>
          <Pressable onPress={onEdit} style={styles.iconButton}>
            <Ionicons name="pencil" size={18} color={Colors.black900} />
          </Pressable>

          <Pressable onPress={onDeposit} style={styles.iconButton}>
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={Colors.success}
            />
          </Pressable>

          <Pressable onPress={onDelete} style={styles.iconButton}>
            <Ionicons name="trash-outline" size={18} color={Colors.danger} />
          </Pressable>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={[styles.smallCard, styles.totalPaidCard]}>
          <Text style={styles.label}>Paid</Text>
          <Text style={styles.value}>₱{totalPaid}</Text>
        </View>

        <View style={[styles.smallCard, styles.balanceCard]}>
          <Text style={styles.label}>Balance</Text>
          <Text style={styles.value}>₱{balance}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  headerLeft: {
    flex: 1,
    paddingRight: 8,
  },

  name: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.textPrimary,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },

  jerseyNumber: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },

  selectionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },

  selectionChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.black900,
  },

  icons: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },

  iconButton: {
    padding: 2,
  },

  infoRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },

  smallCard: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderWidth: 1.5,
  },

  totalPaidCard: {
    borderColor: Colors.success,
  },

  balanceCard: {
    borderColor: Colors.danger,
  },

  label: {
    fontSize: 11,
    color: Colors.textSecondary,
  },

  value: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: 2,
  },
});
