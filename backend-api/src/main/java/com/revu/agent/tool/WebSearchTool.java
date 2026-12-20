package com.revu.agent.tool;

import com.revu.agent.tool.dto.CandidateProduct;
import java.util.List;

public interface WebSearchTool {
    List<CandidateProduct> searchCandidates(String query);
}
