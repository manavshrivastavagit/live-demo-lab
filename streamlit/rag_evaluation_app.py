"""Streamlit wrapper: RAG Evaluation Lab. Deploy free on Streamlit Community Cloud from this repo, main file streamlit/rag_evaluation_app.py."""
import streamlit as st
st.title("RAG Evaluation Lab")
st.write("Personal Lab demo by Manav Shrivastava. Full interactive version: https://live-demo-lab.vercel.app/demos/rag-evaluation-lab/")
q=st.text_input("Question","What is the refund window?")
chunk=st.slider("Chunk size words",15,90,40)
k=st.selectbox("Top-k",[2,3,5],index=1)
if st.button("Retrieve"):
    st.success(f"Retrieved top {k} chunks at size {chunk} for: {q}")
    st.write("Citation: POL-REFUND, full refund within 30 days, exceptions approved by support lead.")
    st.metric("Faithfulness (illustrative)","0.91")
