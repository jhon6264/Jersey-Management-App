import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type RemainingPlayer = {
  id: string;
  name: string;
  remainingBalance: number;
};

type ToPaySummaryCardProps = {
  totalRemaining: number;
  players?: RemainingPlayer[];
};

export default function ToPaySummaryCard({
  totalRemaining,
  players = [],
}: ToPaySummaryCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setExpanded((prev) => !prev)}
        style={styles.header}
      >
        <View>
          <Text style={styles.label}>Remaining Balance</Text>
          <Text style={styles.amount}>₱{totalRemaining}</Text>
        </View>

        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={22}
          color={"#ffffff"}
        />
      </Pressable>

      {expanded && (
        <View style={styles.expandedContent}>
          {players.length > 0 ? (
            players.map((player) => (
              <View key={player.id} style={styles.playerRow}>
                <Text style={styles.playerName}>{player.name}</Text>
                <Text style={styles.playerAmount}>
                  ₱{player.remainingBalance}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No remaining balances yet.</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.black900,
    borderRadius: 18,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 14,
    color: Colors.black200,
    marginBottom: 8,
  },
  amount: {
    fontSize: 30,
    fontWeight: "700",
    color: Colors.background,
  },
  expandedContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.black700,
    gap: 12,
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  playerName: {
    fontSize: 14,
    color: "#ffffff",
    flex: 1,
    marginRight: 12,
  },
  playerAmount: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.danger,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.black300,
  },
});
