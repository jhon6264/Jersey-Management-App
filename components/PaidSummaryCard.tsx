import { Colors } from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";

type PaidSummaryCardProps = {
  totalCollected: number;
};

export default function PaidSummaryCard({
  totalCollected,
}: PaidSummaryCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Total Collected</Text>
      <Text style={styles.amount}>₱{totalCollected}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.black900,
    borderRadius: 18,
    padding: 16,
  },
  label: {
    fontSize: 14,
    color: Colors.black200,
    marginBottom: 8,
  },
  amount: {
    fontSize: 30,
    fontWeight: "700",
    color: Colors.success,
  },
});
