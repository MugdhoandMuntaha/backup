#include<bits/stdc++.h>
using namespace std;
template<typename T>
class Graph{
    public:
    unordered_map<T, vector<pair<T,int>>> adj;
    vector<tuple<T, T, int>> edges;
    void addEdge(int u, int v, int w = 1, bool directed = false){
        adj[u].push_back({v,w});
        edges.push_back({u,v,w});
        if(!directed) adj[v].push_back({u,w});
    }
    void printEdgeList(){
        for(auto from: adj){
            cout<<from.first<<" -> {";
            for(auto &to: from.second){
                cout<<"("<<to.first<<","<<to.second<<")";
            }
            cout<<"}"<<endl;
        }
    }
    void bfs(T src){
        unordered_map<T, bool> visited;
        queue<T> q;
        q.push(src);
        visited[src] = true;
        while(!q.empty()){
            T temp = q.front();
            q.pop();
            cout<<temp<<" ";
            for(auto &neigh : adj[temp]){
                T node = neigh.first;
                if(!visited[node]){
                    visited[node] = true;
                    q.push(node);
                }
            }
        }
    }
    void dijkstras(T src){
        unordered_map<T, int> distance;
        for(auto &node: adj){
            distance[node.first] = INT_MAX;
        }
        priority_queue<pair<int,T>, vector<pair<int,T>>, greater<pair<int, T>>> pq;
        distance    [src] = 0;
        pq.push({0,src});
        while(!pq.empty()){
            T node = pq.top().second;
            int weight = pq.top().first;
            pq.pop();
            for(auto &temp: adj[node]){
                T neighbor = temp.first;
                int neighborWeight = temp.second;
                if(weight+neighborWeight<distance[neighbor]){
                    distance[neighbor] = weight+neighborWeight;
                    pq.push({distance[neighbor], neighbor});
                }
            }
        }
        cout<<src<<" -> ";
        for(auto node: distance){
            cout<<"("<<node.first<<" ,"<<node.second<<")";
        }

    }
    void bellmanFord
};
int main(){
    Graph<int> g;
    int n,e;
    cout<<"Enter n, e: ";
    cin>>n>>e;
    for(int i=0; i<e; i++){
        int u,v,w;
        cin>>u>>v>>w;
        g.addEdge(u,v,w);
    }
    g.printEdgeList();
    g.bfs(0);
    g.dijkstras(0);
}