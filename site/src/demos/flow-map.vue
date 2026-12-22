<script setup lang="ts">
import { ref } from "vue";
import FlowMap from "@kit/FlowMap.vue";
import type { FlowEdge, FlowNode } from "@kit/flow-map";
import { kindColour, kindIcon } from "@kit/kind-colour";

const selected = ref("");
const wildcard = { icon: kindIcon("wildcard"), color: kindColour("wildcard") };
const rule = kindColour("constraint");
const nodes: FlowNode[] = [
  { id: "race", label: "$race", description: "elven, human, orcish", ...wildcard },
  { id: "class", label: "$class", description: "mage, warrior, rogue", ...wildcard },
  { id: "setting", label: "$setting", description: "forest, city, ruins", ...wildcard },
  { id: "outfit", label: "$outfit", description: "mage, warrior, rogue", ...wildcard },
  { id: "weapon", label: "$weapon", description: "staff, blade, gun", ...wildcard },
  { id: "light", label: "$light", description: "Follows the setting", icon: kindIcon("derivation"), color: kindColour("derivation") },
];
const edges: FlowEdge[] = [
  { id: "1", from: "class", to: "outfit", label: "same role", color: rule },
  { id: "2", from: "class", to: "weapon", label: "mage only staff", color: rule },
  { id: "3", from: "race", to: "weapon", label: "elven never gun", color: rule },
  { id: "4", from: "setting", to: "light", label: "sets it", color: kindColour("derivation") },
];
</script>

<template>
  <div class="wp-kit__stack">
    <FlowMap v-model:selected="selected" :nodes="nodes" :edges="edges" aria-label="Pack plan" />
    <p class="wp-kit__caption">Selected: {{ selected || "nothing" }}</p>
    <div class="wp-kit__canvas">
      <p class="wp-kit__caption">Canvas, size sm</p>
      <FlowMap :nodes="nodes.slice(2, 4)" :edges="[{ id: 'x', from: 'setting', to: 'outfit' }]" size="sm" aria-label="Small map" />
    </div>
  </div>
</template>
