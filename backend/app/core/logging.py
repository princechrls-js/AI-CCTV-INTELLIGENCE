import logging

def setup_logging():
    # Basic configuration for standard logging
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s - [%(levelname)s] - %(name)s - %(message)s",
    )
    
    logger = logging.getLogger("AI_CCTV_BACKEND")
    logger.setLevel(logging.INFO)
    
    return logger

logger = setup_logging()
