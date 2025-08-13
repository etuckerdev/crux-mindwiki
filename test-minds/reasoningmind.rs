// Generated Mind: ReasoningMind
// Version: 1.0.0
// Generated from CRUX Mind Registry
// Manifold Type: Euclidean

use async_trait::async_trait;
use crux_core::{Mind, Context, CruxResult};

use crate::llm_client::{AiClient, ChatCompletionRequest, LlmMessage};
use async_trait::async_trait;
use crux_apis::{Context, Mind, MindError, MindResult, Voice};
use std::sync::Arc;
use tracing::info;

#[derive(Debug)]
pub struct ReasoningMind<PL: Send + Sync + std::fmt::Debug + 'static> {
    name: String,
    voice: Voice,
    llm_client: Arc<dyn AiClient + Send + Sync>,
    _phantom: std::marker::PhantomData<PL>,
}

impl<PL: Send + Sync + std::fmt::Debug + 'static> ReasoningMind<PL> {
    pub fn new(llm_client: Arc<dyn AiClient + Send + Sync>) -> Self {
        Self {
            name: "ReasoningMind".to_string(),
            voice: Voice::Analyst,
            llm_client,
            _phantom: std::marker::PhantomData,
        }
    }
}

#[async_trait]
impl<PL: Send + Sync + std::fmt::Debug + 'static> Mind<PL> for ReasoningMind<PL> {
    fn name(&self) -> &str {
        &self.name
    }

    fn voice(&self) -> Voice {
        self.voice
    }

    async fn run(&mut self, context: &mut Context<PL>) -> MindResult<String> {
        info!("ReasoningMind: Running...");

        let problem_statement = context.get_query().ok_or_else(|| {
            MindError::InputParsing("Missing 'query' for reasoning task".to_string())
        })?;

        // Prompt the LLM for chain-of-thought reasoning
        let system_prompt = "You are a highly logical reasoning engine. Break down the user's problem into logical steps, explain your thought process, and then provide a concise final answer. Use a step-by-step approach.";
        let user_prompt = format!(
            "Problem: {problem_statement}\n\nThink step by step and provide your reasoning."
        );

        let messages = vec![
            LlmMessage {
                role: "system".to_string(),
                content: system_prompt.to_string(),
            },
            LlmMessage {
                role: "user".to_string(),
                content: user_prompt.to_string(),
            },
        ];

        let request = ChatCompletionRequest {
            model: "gpt-4o".to_string(), // Use a capable reasoning model
            messages,
            temperature: Some(0.2), // Lower temperature for more deterministic reasoning
            max_tokens: Some(1000),
        };

        let response = self
            .llm_client
            .chat_completion(request)
            .await
            .map_err(|e| MindError::LlmError(format!("LLM reasoning failed: {e}")))?;

        let llm_reasoning_output = response
            .choices
            .first()
            .map(|c| c.message.content.clone())
            .ok_or_else(|| {
                MindError::LlmError("LLM reasoning response missing content".to_string())
            })?;

        info!("ReasoningMind: Received reasoning output from LLM.");

        // The output should contain both the reasoning steps and the final answer.
        // Further parsing might be needed if a structured output is desired.
        Ok(llm_reasoning_output)
    }

    fn box_clone(&self) -> Box<dyn Mind<PL>> {
        Box::new(Self::new(Arc::clone(&self.llm_client)))
    }
}


// Auto-generated trait implementation
#[async_trait]
impl Mind for ReasoningMind {
    async fn process(&self, context: &Context) -> CruxResult<String> {
        self.process_request(context).await
    }
    
    fn get_info(&self) -> String {
        format!("{} - {}", "ReasoningMind", "ReasoningMind cognitive mind implementation")
    }
}