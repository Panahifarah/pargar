package api

import (
	"net/http"
)

func (s *Server) handleCommunity(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	writeJSON(w, http.StatusOK, map[string]any{
		"socials":      s.loadSocials(ctx),
		"contributors": s.loadContributors(ctx),
	})
}
