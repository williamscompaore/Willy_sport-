
import React, { useCallback, useEffect, useState } from "react";
import {
  SafeAreaView, ScrollView, View, Text, Pressable, StyleSheet,
  StatusBar, ActivityIndicator, Linking
} from "react-native";

const GOLD = "#D9B85F";
const BG = "#090909";
const PANEL = "#242424";
const SPORTS = [
  { name: "Football", key: "football", icon: "⚽", league: "premier-league" },
  { name: "Basketball", key: "basketball", icon: "🏀", league: "nba" },
  { name: "Tennis", key: "tennis", icon: "🎾", league: "atp-rankings" },
];
const API = "https://sportscore.com/api/widget";

function getMatchNames(m) {
  const home = m.home_team || m.homeTeam?.name || m.home?.name || m.home || "Équipe à confirmer";
  const away = m.away_team || m.awayTeam?.name || m.away?.name || m.away || "Adversaire à confirmer";
  const score = m.score || m.scores || {};
  const homeScore = score.home ?? score.home_score ?? m.home_score;
  const awayScore = score.away ?? score.away_score ?? m.away_score;
  const scoreText = homeScore != null && awayScore != null
    ? `${homeScore} - ${awayScore}`
    : "—";
  const status = m.status || m.state || m.match_status || "Horaire à confirmer";
  const competition = m.competition?.name || m.league?.name || m.tournament?.name || "";
  return {
    home: String(home),
    away: String(away),
    score: scoreText,
    status: String(status),
    competition
  };
}

function MatchCard({ item }) {
  const m = getMatchNames(item);
  return (
    <View style={styles.matchCard}>
      {!!m.competition && <Text style={styles.smallGold}>{m.competition}</Text>}
      <View style={styles.matchLine}>
        <Text style={styles.team}>{m.home}</Text>
        <Text style={styles.score}>{m.score}</Text>
        <Text style={styles.team}>{m.away}</Text>
      </View>
      <Text style={styles.status}>{m.status}</Text>
    </View>
  );
}

function SportScreen({ sport, onBack, onPremium }) {
  const [tab, setTab] = useState("Matchs");
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState("");

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const url = `${API}/matches/?sport=${sport.key}&limit=30`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Erreur serveur (${response.status})`);
      const json = await response.json();
      const rows = Array.isArray(json.matches) ? json.matches :
        Array.isArray(json.data) ? json.data : [];
      setMatches(rows);
      setUpdated(new Date().toLocaleTimeString());
      if (!rows.length) setError("Aucun match disponible pour le moment.");
    } catch (e) {
      setError("Impossible de charger les matchs. Vérifie ta connexion Internet et réessaie.");
    } finally {
      setLoading(false);
    }
  }, [sport.key]);

  useEffect(() => { loadMatches(); }, [loadMatches]);

  return (
    <>
      <View style={styles.topRow}>
        <Pressable onPress={onBack}><Text style={styles.back}>← Accueil</Text></Pressable>
        <Text style={styles.pageSport}>{sport.name.toUpperCase()}</Text>
      </View>
      <Text style={styles.sectionTitle}>Suivre {sport.name.toLowerCase()}</Text>
      <View style={styles.tabRow}>
        <Pressable style={[styles.pill, tab === "Matchs" && styles.pillActive]} onPress={() => setTab("Matchs")}>
          <Text style={[styles.pillText, tab === "Matchs" && styles.pillTextActive]}>Matchs</Text>
        </Pressable>
        <Pressable style={[styles.pill, tab === "Classements" && styles.pillActive]} onPress={() => setTab("Classements")}>
          <Text style={[styles.pillText, tab === "Classements" && styles.pillTextActive]}>Classements</Text>
        </Pressable>
      </View>

      {tab === "Matchs" ? (
        <>
          <View style={styles.refreshRow}>
            <Text style={styles.note}>DONNÉES SPORTIVES EN LIGNE</Text>
            <Pressable onPress={loadMatches}><Text style={styles.refresh}>↻ Actualiser</Text></Pressable>
          </View>
          {!!updated && <Text style={styles.updated}>Dernière actualisation : {updated}</Text>}
          {loading && <ActivityIndicator color={GOLD} size="large" style={{ margin: 20 }} />}
          {!!error && <Text style={styles.error}>{error}</Text>}
          {!loading && matches.map((m, i) => <MatchCard key={String(m.id || m.slug || i)} item={m} />)}
        </>
      ) : (
        <View style={styles.panel}>
          <Text style={styles.goldTitle}>CLASSEMENTS</Text>
          <Text style={styles.body}>
            Les classements dépendent de chaque compétition. Ils seront ajoutés avec le choix du championnat ou du tournoi.
          </Text>
          <Text style={styles.muted}>
            Pour le tennis, nous afficherons plutôt les classements ATP et WTA, et non un classement de championnat.
          </Text>
        </View>
      )}

      <Pressable style={styles.premiumSmall} onPress={onPremium}>
        <Text style={styles.goldTitle}>★ STATISTIQUES PREMIUM</Text>
        <Text style={styles.muted}>Comparaisons et analyses avancées (à développer).</Text>
      </Pressable>
      <Pressable onPress={() => Linking.openURL("https://sportscore.com/")}>
        <Text style={styles.attribution}>Données sportives fournies par SportScore ↗</Text>
      </Pressable>
    </>
  );
}

export default function App() {
  const [screen, setScreen] = useState("Accueil");
  const [sport, setSport] = useState(SPORTS[0]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.brand}>WILLY SPORT</Text>
          <Text style={styles.headerTag}>FOOTBALL • BASKETBALL • TENNIS</Text>
        </View>

        {screen === "Accueil" && (
          <>
            <View style={styles.hero}>
              <Text style={styles.goldTitle}>BIENVENUE SUR WILLY SPORT</Text>
              <Text style={styles.heroTitle}>Toute l'actualité sportive.</Text>
              <Text style={styles.muted}>Football • Basketball • Tennis</Text>
            </View>
            <Text style={styles.sectionTitle}>Explorer les sports</Text>
            <View style={styles.sportsRow}>
              {SPORTS.map(s => (
                <Pressable key={s.key} style={styles.sportCard} onPress={() => { setSport(s); setScreen("Sport"); }}>
                  <Text style={styles.sportIcon}>{s.icon}</Text>
                  <Text style={styles.sportName}>{s.name}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable style={styles.premium} onPress={() => setScreen("Premium")}>
              <Text style={styles.goldTitle}>ESPACE PREMIUM</Text>
              <Text style={styles.heroTitle}>Débloque les statistiques avancées</Text>
              <Text style={styles.muted}>Accède aux fonctionnalités avancées.</Text>
            </Pressable>
            <Text style={styles.footer}>WILLY SPORT • VERSION DE DÉVELOPPEMENT</Text>
          </>
        )}

        {screen === "Sport" && (
          <SportScreen sport={sport} onBack={() => setScreen("Accueil")} onPremium={() => setScreen("Premium")} />
        )}

        {screen === "Premium" && (
          <View style={styles.panel}>
            <Text style={styles.goldTitle}>ESPACE PREMIUM</Text>
            <Text style={styles.heroTitle}>Statistiques avancées</Text>
            <Text style={styles.body}>Cet espace est réservé aux analyses détaillées, comparaisons et statistiques supplémentaires.</Text>
            <Text style={styles.note}>Les abonnements et paiements ne sont pas encore activés.</Text>
            <Pressable style={styles.goldButton} onPress={() => setScreen("Accueil")}>
              <Text style={styles.goldButtonText}>← Retour à l'accueil</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: { padding: 20, paddingBottom: 44 },
  header: { marginTop: 12, marginBottom: 26 },
  brand: { color: "#F5F5F5", fontSize: 25, fontWeight: "900", letterSpacing: 1 },
  headerTag: { color: GOLD, fontSize: 10, letterSpacing: 1.5, marginTop: 5 },
  hero: { backgroundColor: PANEL, borderRadius: 22, padding: 22, marginBottom: 28 },
  goldTitle: { color: GOLD, fontSize: 18, fontWeight: "800", marginBottom: 13 },
  heroTitle: { color: "#FFF", fontSize: 27, fontWeight: "800", lineHeight: 35, marginBottom: 12 },
  muted: { color: "#BDBDBD", fontSize: 15, lineHeight: 22 },
  sectionTitle: { color: GOLD, fontSize: 24, fontWeight: "800", marginBottom: 16 },
  sportsRow: { flexDirection: "row", gap: 9, marginBottom: 24 },
  sportCard: { flex: 1, minHeight: 110, backgroundColor: PANEL, borderRadius: 18, alignItems: "center", justifyContent: "center", padding: 7 },
  sportIcon: { fontSize: 28, marginBottom: 8 },
  sportName: { color: "#FFF", fontSize: 13, fontWeight: "700" },
  premium: { backgroundColor: PANEL, borderRadius: 22, padding: 22 },
  footer: { color: "#888", textAlign: "center", marginTop: 30, fontSize: 11 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  back: { color: GOLD, fontSize: 16, fontWeight: "700" },
  pageSport: { color: "#FFF", fontWeight: "900", letterSpacing: 1 },
  tabRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  pill: { borderWidth: 1, borderColor: "#555", borderRadius: 20, paddingVertical: 9, paddingHorizontal: 17 },
  pillActive: { backgroundColor: GOLD, borderColor: GOLD },
  pillText: { color: "#EEE", fontWeight: "700" },
  pillTextActive: { color: BG },
  note: { color: GOLD, fontSize: 11, fontWeight: "800", letterSpacing: 0.6, marginVertical: 12 },
  refreshRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  refresh: { color: GOLD, fontWeight: "800" },
  updated: { color: "#888", fontSize: 11, marginBottom: 10 },
  error: { color: "#F0C66A", backgroundColor: PANEL, padding: 14, borderRadius: 12, marginVertical: 10 },
  matchCard: { backgroundColor: PANEL, borderRadius: 16, padding: 16, marginBottom: 12 },
  smallGold: { color: GOLD, fontSize: 12, marginBottom: 12, fontWeight: "700" },
  matchLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  team: { color: "#FFF", flex: 1, fontSize: 14, fontWeight: "700" },
  score: { color: GOLD, fontSize: 17, fontWeight: "900" },
  status: { color: "#AAA", fontSize: 11, marginTop: 10 },
  panel: { backgroundColor: PANEL, borderRadius: 22, padding: 22 },
  body: { color: "#F1F1F1", fontSize: 17, lineHeight: 26, marginBottom: 14 },
  premiumSmall: { backgroundColor: "#1B1B1B", borderColor: "#6D5B2C", borderWidth: 1, borderRadius: 16, padding: 17, marginTop: 22 },
  attribution: { color: GOLD, textDecorationLine: "underline", textAlign: "center", marginTop: 18, fontSize: 12 },
  goldButton: { backgroundColor: GOLD, borderRadius: 14, padding: 15, alignItems: "center", marginTop: 22 },
  goldButtonText: { color: BG, fontWeight: "900", fontSize: 16 },
});
