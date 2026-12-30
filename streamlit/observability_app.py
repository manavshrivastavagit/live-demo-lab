"""Streamlit wrapper: LLM Observability and Evals."""
import streamlit as st
st.title("LLM Observability and Evals")
st.write("Full version: https://live-demo-lab.vercel.app/demos/llm-observability-evals/")
thr=st.slider("Drift alert below quality %",70,95,85)
if st.button("Run eval v1 vs v2"):
    st.bar_chart({"quality":[84,91],"tokens_k":[3.1,2.6]})
    st.success("v2 above threshold, safe to canary." if 91>=thr else "Drift alert, block rollout.")
